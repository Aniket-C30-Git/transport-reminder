import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadAll, deleteVehicle, sendReminders } from "./api";
import { PAGE_SIZE, CACHE_KEY } from "./constants";
import { analyzeVehicle } from "./utils";

import SearchBar from "./components/SearchBar";
import VehicleTable from "./components/VehicleTable";
import Pagination from "./components/Pagination";
import Modal from "./components/Modal";
import VehicleForm from "./components/VehicleForm";
import VehicleDetails from "./components/VehicleDetails";

// The last loaded data is kept in the browser, so the page opens instantly
function readSaved() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; }
}

export default function App() {
  const [saved] = useState(readSaved);

  const [vehicles, setVehicles] = useState(saved?.vehicles || []);
  const [config, setConfig] = useState(saved?.config || null);

  const [loading, setLoading] = useState(!saved);   // big "Loading" only on the very first visit
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive | alert
  const [page, setPage] = useState(1);

  // null | { type: "add" } | { type: "edit"|"view", vehicleNumber }
  const [modal, setModal] = useState(null);

  const loadId = useRef(0);

  /* ---------- load everything in one call ---------- */
  const load = useCallback(async (force = false) => {
    const id = ++loadId.current;
    setRefreshing(true);
    setError("");
    try {
      const r = await loadAll(force);
      if (id !== loadId.current) return;          // a newer load is running

      setVehicles(r.vehicles);
      setConfig(r.config);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ vehicles: r.vehicles, config: r.config }));
      } catch { /* storage full: ignore */ }
    } catch (e) {
      if (id === loadId.current) setError(e.message);
    } finally {
      if (id === loadId.current) { setLoading(false); setRefreshing(false); }
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ---------- Active/Inactive and alerts for each vehicle ---------- */
  const enriched = useMemo(
    () => vehicles.map((v) => ({ ...v, ...analyzeVehicle(v) })),
    [vehicles]
  );

  const stats = useMemo(() => ({
    total: enriched.length,
    active: enriched.filter((v) => v.active).length,
    inactive: enriched.filter((v) => !v.active).length,
    alert: enriched.filter((v) => v.alerts.length > 0).length,
  }), [enriched]);

  /* ---------- search + filter + pagination (all in the browser) ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qn = q.replace(/[^a-z0-9]/g, "");

    return enriched.filter((v) => {
      if (statusFilter === "active" && !v.active) return false;
      if (statusFilter === "inactive" && v.active) return false;
      if (statusFilter === "alert" && v.alerts.length === 0) return false;
      if (!q) return true;

      const text = [v.vehicleNumber, v.ownerName, v.mobile, v.email].join(" ").toLowerCase();
      return text.includes(q) || (qn && v.vehicleNumber.toLowerCase().includes(qn));
    });
  }, [enriched, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  /* ---------- helpers ---------- */
  function showNotice(text) {
    setNotice(text);
    setTimeout(() => setNotice(""), 5000);
  }

  const closeModal = useCallback(() => setModal(null), []);

  function handleSaved(message) {
    setModal(null);
    showNotice(message);
    load(true);                    // refresh quietly in the background
  }

  async function handleDelete(vehicleNumber) {
    const ok = window.confirm(
      "Delete vehicle " + vehicleNumber + "?\n\n" +
      "All its documents and its Drive folder will be removed."
    );
    if (!ok) return;

    // remove from the screen immediately
    setVehicles((list) => list.filter((v) => v.vehicleNumber !== vehicleNumber));

    try {
      const r = await deleteVehicle(vehicleNumber);
      showNotice(r.message);
    } catch (e) {
      setError(e.message);
    }
    load(true);                    // confirm with the server
  }

  async function handleSendReminders() {
    if (!window.confirm("Send the document alert email to admin now?")) return;
    setSending(true);
    setError("");
    try {
      const r = await sendReminders();
      showNotice(r.message);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  const modalVehicle = modal?.vehicleNumber
    ? enriched.find((v) => v.vehicleNumber === modal.vehicleNumber)
    : null;

  /* ---------- screen ---------- */
  return (
    <div className="container">
      <header className="app-header">
        <h1>Transport Document Auto-Reminder</h1>
        <div className="header-buttons">
          <button className="btn-light" onClick={handleSendReminders} disabled={sending}>
            {sending ? "Sending..." : "✉ Send Alert Email Now"}
          </button>
          <button onClick={() => setModal({ type: "add" })}>+ Add Vehicle</button>
        </div>
      </header>

      <div className="stats">
        <div className="stat"><span>Total</span><b>{stats.total}</b></div>
        <div className="stat green"><span>Active</span><b>{stats.active}</b></div>
        <div className="stat red"><span>Inactive</span><b>{stats.inactive}</b></div>
        <div className="stat orange"><span>Need attention</span><b>{stats.alert}</b></div>
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={(t) => { setSearch(t); setPage(1); }} />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All vehicles</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="alert">Expired / due soon</option>
        </select>
        <button className="btn-light" onClick={() => load(true)} disabled={refreshing}>
          {refreshing ? "Updating..." : "Refresh"}
        </button>
      </div>

      {notice && <div className="notice">{notice}</div>}
      {error && <div className="error-box">{error}</div>}

      <VehicleTable
        vehicles={pageItems}
        loading={loading}
        config={config}
        onView={(n) => setModal({ type: "view", vehicleNumber: n })}
        onEdit={(n) => setModal({ type: "edit", vehicleNumber: n })}
        onDelete={handleDelete}
      />

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalRecords={filtered.length}
        onChange={setPage}
      />

      {modal?.type === "add" && (
        <Modal title="Add Vehicle" onClose={closeModal}>
          <VehicleForm onSaved={handleSaved} onChanged={() => load(true)} onCancel={closeModal} />
        </Modal>
      )}

      {modal?.type === "edit" && modalVehicle && (
        <Modal title={"Edit Vehicle " + modal.vehicleNumber} onClose={closeModal}>
          <VehicleForm
            vehicle={modalVehicle}
            onSaved={handleSaved}
            onChanged={() => load(true)}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal?.type === "view" && modalVehicle && (
        <Modal title={"Vehicle " + modal.vehicleNumber} onClose={closeModal}>
          <VehicleDetails
            vehicle={modalVehicle}
            config={config}
            onEdit={() => setModal({ type: "edit", vehicleNumber: modal.vehicleNumber })}
          />
        </Modal>
      )}
    </div>
  );
}