import { useCallback, useEffect, useRef, useState } from "react";
import { listVehicles, deleteVehicle } from "./api";
import { PAGE_SIZE } from "./constants";
import useDebounce from "./hooks/useDebounce";

import SearchBar from "./components/SearchBar";
import VehicleTable from "./components/VehicleTable";
import Pagination from "./components/Pagination";
import Modal from "./components/Modal";
import VehicleForm from "./components/VehicleForm";
import VehicleDetails from "./components/VehicleDetails";

export default function App() {
  const [vehicles, setVehicles] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // null | { type: "add" } | { type: "edit"|"view", vehicleNumber }
  const [modal, setModal] = useState(null);

  // Ignore answers from old requests (e.g. while the user is still typing)
  const requestId = useRef(0);

  /* ---------- load the current page ---------- */
  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const r = await listVehicles({ page, pageSize: PAGE_SIZE, search: debouncedSearch });
      if (id !== requestId.current) return;

      setVehicles(r.vehicles);
      setTotalPages(r.totalPages);
      setTotalRecords(r.totalRecords);
      if (r.page !== page) setPage(r.page);
    } catch (e) {
      if (id === requestId.current) setError(e.message);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { load(); }, [load]);

  /* ---------- message that disappears after 4 seconds ---------- */
  function showNotice(text) {
    setNotice(text);
    setTimeout(() => setNotice(""), 4000);
  }

  function handleSearch(text) {
    setSearch(text);
    setPage(1);
  }

  const closeModal = useCallback(() => setModal(null), []);

  function handleSaved(message) {
    setModal(null);
    showNotice(message);
    load();
  }

  async function handleDelete(vehicleNumber) {
    const ok = window.confirm(
      "Delete vehicle " + vehicleNumber + "?\n\n" +
      "All its documents and its Drive folder will be removed."
    );
    if (!ok) return;

    try {
      const r = await deleteVehicle(vehicleNumber);
      showNotice(r.message);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  /* ---------- screen ---------- */
  return (
    <div className="container">
      <header className="app-header">
        <h1>Transport Document Auto-Reminder</h1>
        <button onClick={() => setModal({ type: "add" })}>+ Add Vehicle</button>
      </header>

      <div className="toolbar">
        <SearchBar value={search} onChange={handleSearch} />
        <button className="btn-light" onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {notice && <div className="notice">{notice}</div>}
      {error && <div className="error-box">{error}</div>}

      <VehicleTable
        vehicles={vehicles}
        loading={loading}
        onView={(n) => setModal({ type: "view", vehicleNumber: n })}
        onEdit={(n) => setModal({ type: "edit", vehicleNumber: n })}
        onDelete={handleDelete}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        totalRecords={totalRecords}
        onChange={setPage}
      />

      {modal?.type === "add" && (
        <Modal title="Add Vehicle" onClose={closeModal}>
          <VehicleForm
            onSaved={handleSaved}
            onChanged={load}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal?.type === "edit" && (
        <Modal title={"Edit Vehicle " + modal.vehicleNumber} onClose={closeModal}>
          <VehicleForm
            vehicleNumber={modal.vehicleNumber}
            onSaved={handleSaved}
            onChanged={load}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal?.type === "view" && (
        <Modal title={"Vehicle " + modal.vehicleNumber} onClose={closeModal}>
          <VehicleDetails
            vehicleNumber={modal.vehicleNumber}
            onEdit={() => setModal({ type: "edit", vehicleNumber: modal.vehicleNumber })}
          />
        </Modal>
      )}
    </div>
  );
}