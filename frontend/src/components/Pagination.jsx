import { PAGE_SIZE } from "../constants";

export default function Pagination({ page, totalPages, totalRecords, onChange }) {
  if (totalRecords === 0) return null;

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, totalRecords);

  return (
    <div className="pagination">
      <span className="muted">Showing {from}–{to} of {totalRecords}</span>

      <div className="pager">
        <button className="btn-light" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          ← Previous
        </button>
        <span className="page-no">Page {page} / {totalPages}</span>
        <button className="btn-light" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          Next →
        </button>
      </div>
    </div>
  );
}