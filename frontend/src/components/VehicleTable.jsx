import { formatDate, whatsappUrl } from "../utils";

function chipText(days) {
  if (days < 0) return days === -1 ? "1d over" : -days + "d over";
  return days === 0 ? "today" : days + "d";
}

export default function VehicleTable({ vehicles, loading, config, onView, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Vehicle No.</th>
            <th>Owner</th>
            <th>Mobile</th>
            <th>Status</th>
            <th>Next Expiry</th>
            <th>WhatsApp Reminder</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {loading && vehicles.length === 0 && (
            <tr><td colSpan="7" className="empty">Loading...</td></tr>
          )}

          {!loading && vehicles.length === 0 && (
            <tr><td colSpan="7" className="empty">No vehicles found</td></tr>
          )}

          {vehicles.map((v) => (
            <tr key={v.vehicleNumber}>
              <td><b>{v.vehicleNumber}</b></td>
              <td>{v.ownerName}</td>
              <td>{v.mobile}</td>

              <td>
                <span
                  className={v.active ? "badge green" : "badge red"}
                  title={v.active ? "" : "A document is overdue by " + v.overdueDays + " days"}
                >
                  {v.active ? "Active" : "Inactive"}
                </span>
              </td>

              <td>{v.earliestExpiry ? formatDate(v.earliestExpiry) : "-"}</td>

              <td>
                <div className="chips">
                  {v.alerts.length === 0 && <span className="muted">-</span>}
                  {v.alerts.map((a) => (
                    <a
                      key={a.documentType}
                      className={a.days < 0 ? "wa-btn red" : "wa-btn"}
                      href={whatsappUrl(config, v, a)}
                      target="_blank"
                      rel="noreferrer"
                      title={"Send " + a.documentType + " reminder on WhatsApp to " + v.ownerName}
                    >
                      💬 {a.documentType} <small>{chipText(a.days)}</small>
                    </a>
                  ))}
                </div>
              </td>

              <td className="actions">
                <button className="btn-light btn-sm" onClick={() => onView(v.vehicleNumber)}>View</button>
                <button className="btn-sm" onClick={() => onEdit(v.vehicleNumber)}>Edit</button>
                <button className="btn-danger btn-sm" onClick={() => onDelete(v.vehicleNumber)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}