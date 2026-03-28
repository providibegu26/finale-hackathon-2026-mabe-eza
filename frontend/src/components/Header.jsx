import React from "react";
import { useNavigate } from "react-router-dom";

function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{
        width: 18,
        height: 18,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }}
    >
      <path d="M15 17H9l-1.5-1.5v-4a4.5 4.5 0 019 0v4z" />
      <path d="M6.5 17h11" />
      <path d="M10 19a2 2 0 004 0" />
    </svg>
  );
}

export function Header() {
  const navigate = useNavigate();

  return (
    <header
      style={{
        height: 76,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 18px",
        margin: "12px",
        borderRadius: 20,
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E0E0E0",
      }}
    >
      <div
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: "#1C3F71",
          lineHeight: 1,
        }}
      >
        Dashboard
      </div>

      <button
        type="button"
        title="Notifications"
        onClick={() => navigate("/notifications")}
        style={{
          width: 40,
          height: 40,
          borderRadius: 999,
          border: "none",
          backgroundColor: "#FFF1E0",
          color: "#1C3F71",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          transition:
            "background-color 0.25s ease-in-out, transform 0.2s ease-in-out",
          position: "relative",
        }}
      >
        <BellIcon />
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            backgroundColor: "#EE9221",
            position: "absolute",
            top: 10,
            right: 10,
            border: "1px solid #FFFFFF",
          }}
        />
      </button>
    </header>
  );
}

