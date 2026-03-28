import React, { useState } from "react";
import { UserStatusBadge } from "./UserStatusBadge";

function scoreColor(score) {
  if (score >= 70) return "#D32F2F";
  if (score >= 40) return "#FFBF00";
  return "#388E3C";
}

export function UsersTable({ users, onUserClick }) {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <section
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        border: "1px solid #E0E0E0",
      }}
    >
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "separate",
            borderSpacing: 0,
            fontSize: 13,
            color: "#1C3F71",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#E0E0E0" }}>
              {["Client", "Statut", "Score de risque", "Localisation"].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const rowHover = hoveredId === user.id;
              return (
                <tr
                  key={user.id}
                  onClick={() => {
                    if (onUserClick) onUserClick(user.id);
                  }}
                  onMouseEnter={() => setHoveredId(user.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{
                    backgroundColor: rowHover ? "#FFF1E0" : "#FFFFFF",
                    transition: "background-color 0.2s ease-in-out",
                    cursor: onUserClick ? "pointer" : "default",
                  }}
                >
                  <td style={{ padding: "12px", borderBottom: "1px solid #E0E0E0" }}>
                    <div style={{ fontWeight: 600 }}>{user.name}</div>
                  </td>
                  <td style={{ padding: "12px", borderBottom: "1px solid #E0E0E0" }}>
                    <UserStatusBadge status={user.status} />
                  </td>
                  <td style={{ padding: "12px", borderBottom: "1px solid #E0E0E0" }}>
                    <span style={{ color: scoreColor(user.riskScore), fontWeight: 700 }}>
                      {user.riskScore}%
                    </span>
                  </td>
                  <td style={{ padding: "12px", borderBottom: "1px solid #E0E0E0" }}>
                    {user.location}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

