import { useEffect, useState } from "react";
import { getVehicle } from "../api";
import { expiryStatus, formatDate } from "../utils";

export default function VehicleDetails({ vehicleNumber, onEdit }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getVehicle(vehicleNumber)
      .then((r) => { if (alive) setData(r); })
      .catch((e) => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, [vehicleNumber]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading...</p>;

  const { vehicle: v, documents } = data;

  return (
    <div>
      <div className="info-grid">
        <div><span>Vehicle Number</span><b>{v.vehicleNumber}</b></div>
        <div><span>Owner Name</span><b>{v.ownerName}</b></div>
        <div><span>Mobile</span><b>{v.mobile}</b></div>
        <div><span>Email</span><b>{v.email || "-"}</b></div>
        <div><span>Bank Account Name</span><b>{v.bankAccountName || "-"}</b></div>
        <div><span>Bank Account No.</span><b>{v.bankAccountNumber || "-"}</b></div>
        <div><span>Bank Name</span><b>{v.bankName || "-"}</b></div>
        <div><span>IFSC</span><b>{v.ifsc || "-"}</b></div>
      </div>

      <p>
        <a href={v.folderUrl} target="_blank" rel="noreferrer">📁 Open Drive folder</a>
      </p>

      <h4>Documents</h4>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Type</th><th>Number</th><th>Expiry</th><th>File</th></tr>
          </thead>
          <tbody>
            {documents.length === 0 && (
              <tr><td colSpan="4" className="empty">No documents added</td></tr>
            )}
            {documents.map((d) => {
              const status = expiryStatus(d.expiryDate);
              return (
                <tr key={d.documentId}>
                  <td><b>{d.documentType}</b></td>
                  <td>{d.documentNumber || "-"}</td>
                  <td>
                    {d.expiryDate ? formatDate(d.expiryDate) : "-"}{" "}
                    {status && <span className={status.cls}>{status.label}</span>}
                  </td>
                  <td>
                    {d.fileUrl
                      ? <a href={d.fileUrl} target="_blank" rel="noreferrer">Open file</a>
                      : <span className="muted">No file</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Step 8: Email and WhatsApp reminder buttons will be added here */}

      <div className="form-actions">
        <button onClick={onEdit}>Edit</button>
      </div>
    </div>
  );
}