import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

export const usePagination = (data, pageSize = 20) => {
  const [page, setPage] = React.useState(1);

  // Reset to page 1 when data changes (e.g. after search)
  React.useEffect(() => { setPage(1); }, [data.length]);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const start = (page - 1) * pageSize;
  const paged = data.slice(start, start + pageSize);

  return { paged, page, setPage, totalPages, total: data.length, start, end: start + paged.length };
};

export const Pagination = ({ page, totalPages, total, start, end, onPage }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination-bar">
      <span className="pagination-info">
        Showing <strong>{start + 1}–{end}</strong> of <strong>{total}</strong>
      </span>
      <div className="pagination-controls">
        <button
          className="page-btn"
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft size={15} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
          .reduce((acc, p, idx, arr) => {
            if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…');
            acc.push(p);
            return acc;
          }, [])
          .map((p, i) =>
            p === '…' ? (
              <span key={`ellipsis-${i}`} className="page-ellipsis">…</span>
            ) : (
              <button
                key={p}
                className={`page-btn ${p === page ? 'active' : ''}`}
                onClick={() => onPage(p)}
              >
                {p}
              </button>
            )
          )}
        <button
          className="page-btn"
          disabled={page === totalPages}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
};
