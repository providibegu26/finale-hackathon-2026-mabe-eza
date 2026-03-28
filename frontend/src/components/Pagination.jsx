import React from "react";

export function Pagination({ pagination, onPageChange, loading }) {
  if (!pagination) return null;

  const { page, hasNext, hasPrev, totalPages, total } = pagination;

  const handlePrev = () => {
    if (!loading && hasPrev && onPageChange) {
      onPageChange(page - 1);
    }
  };

  const handleNext = () => {
    if (!loading && hasNext && onPageChange) {
      onPageChange(page + 1);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 12,
        marginTop: 12,
        borderTop: "1px solid #E0E0E0",
        fontSize: 12,
        color: "#4A6A99",
      }}
    >
      <div>
        Page <strong>{page}</strong> / {totalPages || 1} — {total} transactions
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={handlePrev}
          disabled={!hasPrev || loading}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid #E0E0E0",
            backgroundColor: "#FFFFFF",
            color: "#1C3F71",
            cursor: !hasPrev || loading ? "not-allowed" : "pointer",
          }}
        >
          Précédent
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!hasNext || loading}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid #EE9221",
            backgroundColor: !hasNext || loading ? "#FFF1E0" : "#EE9221",
            color: !hasNext || loading ? "#C07318" : "#FFFFFF",
            cursor: !hasNext || loading ? "not-allowed" : "pointer",
          }}
        >
          Suivant
        </button>
      </div>
    </div>
  );
}

