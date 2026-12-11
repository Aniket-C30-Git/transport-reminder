import { DOC_TYPES } from "../constants";
import { daysLeft, expiryStatus, formatDate, whatsappUrl } from "../utils";

export default function VehicleDetails({ vehicle: v, config, onEdit }) {
  const documents = [...v.documents].sort(
    (a, b) => DOC_TYPES.indexOf(a.documentType) - DOC_TYPES.indexOf(b.documentType)
  );

  return (
    <div>
      <div className="info-grid">
        <div><span>Vehicle Number</span><b>{v.vehicleNumber}</b></div>
        <div>
          <span>Status</span>
          <b>
            <span className={v.active ? "badge green" : "badge red"}>
              {v.active ? "Active" : "Inactive"}
            </span>
          </b>
        </div>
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
            <tr><th>Type</th><th>Number</th><th>Expiry</th><th>File</th><th>WhatsApp</th></tr>
          </thead>
          <tbody>
            {documents.length === 0 && (
              <tr><td colSpan="5" className="empty">No documents added</td></tr>
            )}
            {documents.map((d) => {
              const status = expiryStatus(d.expiryDate);
              const days = daysLeft(d.expiryDate);
              const showWa = days !== null && status && status.cls !== "badge green";

              return (
                <tr key={d.documentType}>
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
                  <td>
                    {showWa ? (
                      <a
                        className={days < 0 ? "wa-btn red" : "wa-btn"}
                        href={whatsappUrl(config, v, { ...d, days })}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Send
                      </a>
                    ) : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="form-actions">
        <button onClick={onEdit}>Edit</button>
      </div>
    </div>
  );
}