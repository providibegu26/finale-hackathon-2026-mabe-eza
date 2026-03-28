import React from "react";

const MAP = {
  OK: "#388E3C",
  VERIFY: "#FFBF00",
  BLOCK: "#D32F2F",
};

export function UserStatusBadge({ status }) {
  const color = MAP[status] || "#4A6A99";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 72,
        padding: "4px 10px",
        borderRadius: 999,
        backgroundColor: "#FFFFFF",
        border: `1px solid ${color}`,
        color,
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: 0.2,
      }}
    >
      {status}
    </span>
  );
}

