import React, { useState } from "react";
import logo from "../assets/logo.ico";

function SidebarIcon({ kind }) {
  const common = {
    width: 18,
    height: 18,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (kind === "dashboard") {
    return (
      <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="11" width="7" height="10" rx="1.5" />
        <rect x="3" y="13" width="7" height="8" rx="1.5" />
      </svg>
    );
  }

  if (kind === "transactions") {
    return (
      <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
        <path d="M4 7h16" />
        <path d="M4 12h11" />
        <path d="M4 17h8" />
        <circle cx="18" cy="12" r="2.5" />
      </svg>
    );
  }

  if (kind === "ia") {
    return (
      <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
        <path d="M12 3v4" />
        <path d="M12 17v4" />
        <path d="M3 12h4" />
        <path d="M17 12h4" />
        <circle cx="12" cy="12" r="5" />
      </svg>
    );
  }

  if (kind === "users") {
    return (
      <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 18a5.5 5.5 0 0111 0" />
        <circle cx="17.5" cy="9" r="2.2" />
        <path d="M14.5 18a4.5 4.5 0 013.5-4.3" />
      </svg>
    );
  }

  if (kind === "bell") {
    return (
      <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
        <path d="M15 17H9l-1.5-1.5v-4a4.5 4.5 0 019 0v4z" />
        <path d="M6.5 17h11" />
        <path d="M10 19a2 2 0 004 0" />
      </svg>
    );
  }

  if (kind === "clipboard") {
    return (
      <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
        <path d="M9 4h6v2H9z" />
        <path d="M8 6H6a1 1 0 00-1 1v13a1 1 0 001 1h12a1 1 0 001-1V7a1 1 0 00-1-1h-2" />
        <path d="M9 9h6" />
        <path d="M9 13h6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" style={common} aria-hidden="true">
      <path d="M4 6h16v12H4z" />
      <path d="M8 10h8" />
      <path d="M8 14h6" />
    </svg>
  );
}

export function Sidebar({ activePage = "dashboard", onNavigate }) {
  const [expanded, setExpanded] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);

  const items = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard", route: "dashboard" },
    { id: "transactions", label: "Transactions", icon: "transactions", route: "transactions" },
    { id: "reviews", label: "Cas à traiter", icon: "clipboard", route: "reviews" },
    { id: "alerts", label: "Alertes", icon: "bell", route: "notifications" },
    { id: "users", label: "Utilisateurs", icon: "users", route: "users" },
  ];

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => {
        setExpanded(false);
        setHoveredItem(null);
      }}
      style={{
        width: expanded ? 220 : 60,
        height: "calc(100% - 24px)",
        maxHeight: "calc(100% - 24px)",
        backgroundColor: "#1C3F71",
        color: "#FFFFFF",
        padding: "14px 10px",
        margin: 12,
        borderRadius: 20,
        boxSizing: "border-box",
        alignSelf: "flex-start",
        display: "flex",
        flexDirection: "column",
        alignItems: expanded ? "stretch" : "center",
        gap: 10,
        transition:
          "width 0.3s ease-in-out, background-color 0.3s ease-in-out, color 0.3s ease-in-out",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          minHeight: 40,
          borderRadius: 16,
          backgroundColor: "transparent",
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: expanded ? "flex-start" : "center",
          padding: expanded ? "0 12px" : 0,
          fontWeight: 600,
          fontSize: 13,
          letterSpacing: 0.2,
          transition: "all 0.3s ease-in-out",
        }}
      >
        <span
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <img
            src={logo}
            alt="Rawbank logo"
            style={{ width: 18, height: 18, objectFit: "contain" }}
          />
        </span>
        {expanded && <span style={{ marginLeft: 10 }}>Rawbank</span>}
      </div>

      <nav
        style={{
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          flex: 1,
          justifyContent: "center",
          width: "100%",
        }}
      >
        {items.map((item) => {
          const isHovered = hoveredItem === item.id;
          const isActive = item.route && item.route === activePage;
          const hoverBg = "#FFFFFF";
          const activeBg = "#FFFFFF";
          const textColor = isActive || isHovered ? "#1C3F71" : "#FFFFFF";
          const isClickable = typeof onNavigate === "function" && Boolean(item.route);

          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              onClick={() => {
                if (isClickable) onNavigate(item.route);
              }}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              style={{
                width: "100%",
                height: 44,
                borderRadius: 16,
                border: "none",
                backgroundColor: isActive
                  ? activeBg
                  : isHovered
                  ? hoverBg
                  : "transparent",
                color: textColor,
                display: "flex",
                alignItems: "center",
                justifyContent: expanded ? "flex-start" : "center",
                padding: expanded ? "0 14px" : 0,
                gap: expanded ? 10 : 0,
                cursor: isClickable ? "pointer" : "default",
                transition:
                  "background-color 0.25s ease-in-out, color 0.25s ease-in-out, transform 0.25s ease-in-out",
                boxShadow: isActive ? "inset 3px 0 0 #EE9221" : "none",
                transform: isHovered ? "translateX(1px)" : "translateX(0)",
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: isActive || isHovered ? "#1C3F71" : "#FFFFFF",
                  flexShrink: 0,
                }}
              >
                <SidebarIcon kind={item.icon} />
              </span>
              {expanded && (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: isActive ? 700 : 600,
                    whiteSpace: "nowrap",
                    color: textColor,
                  }}
                >
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div
        style={{
          minHeight: 34,
          borderRadius: 12,
          backgroundColor: "transparent",
          color: "#FFFFFF",
          fontSize: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: expanded ? "flex-start" : "center",
          padding: expanded ? "0 10px" : 0,
          transition: "all 0.3s ease-in-out",
          width: "100%",
          opacity: 0.7,
        }}
      >
        {expanded ? "Supervision sécurisée" : "S"}
      </div>
    </aside>
  );
}

