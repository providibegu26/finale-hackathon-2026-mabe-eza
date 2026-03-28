import React from "react";

const COLORS = {
  OK: "#388E3C",
  VERIFY: "#FFBF00",
  BLOCK: "#D32F2F",
};

export function StatusBadge({ status }) {
  if (!status) return null;
  const color = COLORS[status] || "#4A6A99";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 10px",
        borderRadius: 999,
        border: `1px solid ${color}`,
        color,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: 0.4,
        textTransform: "uppercase",
        backgroundColor: "#FFF1E0",
      }}
    >
      {status}
    </span>
  );
}

