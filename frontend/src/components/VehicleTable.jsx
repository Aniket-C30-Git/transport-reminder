import { expiryStatus, formatDate } from "../utils";

export default function VehicleTable({ vehicles, loading, onView, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Vehicle No.</th>
            <th>Owner</th>
            <th>Mobile</th>
            <th>Documents</th>
            <th>Next Expiry</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {loading && vehicles.length === 0 && (
            <tr><td colSpan="6" className="empty">Loading...</td></tr>
          )}

          {!loading && vehicles.length === 0 && (
            <tr><td colSpan="6" className="empty">No vehicles found</td></tr>
          )}

          {vehicles.map((v) => {
            const status = expiryStatus(v.earliestExpiry);
            return (
              <tr key={v.vehicleNumber}>
                <td><b>{v.vehicleNumber}</b></td>
                <td>{v.ownerName}</td>
                <td>{v.mobile}</td>
                <td>{v.docCount}</td>
                <td>
                  {status ? (
                    <>
                      {formatDate(v.earliestExpiry)}{" "}
                      <span className={status.cls}>{status.label}</span>
                    </>
                  ) : "-"}
                </td>
                <td className="actions">
                  <button className="btn-light btn-sm" onClick={() => onView(v.vehicleNumber)}>View</button>
                  <button className="btn-sm" onClick={() => onEdit(v.vehicleNumber)}>Edit</button>
                  <button className="btn-danger btn-sm" onClick={() => onDelete(v.vehicleNumber)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}