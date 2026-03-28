import React, { useState } from "react";
import { UserStatusBadge } from "./UserStatusBadge";

function scoreColor(score) {
  if (score >= 70) return "#D32F2F";
  if (score >= 40) return "#FFBF00";
  return "#388E3C";
}

export function UserTransactions({
  transactions,
  loading,
  error,
  onRetry,
  onRowClick,
}) {
  const [hovered, setHovered] = useState(null);

  return (
    <section
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        border: "1px solid #E0E0E0",
        height: "100%",
      }}
    >
      <div style={{ marginBottom: 8 }}>
        <h3 style={{ margin: 0, fontSize: 15, color: "#1C3F71" }}>
          Transactions de l’utilisateur
        </h3>
        <p style={{ margin: "5px 0 0", fontSize: 12, color: "#4A6A99" }}>
          Source : GET /transactions?userId=…
        </p>
        {error && (
          <div
            style={{
              marginTop: 10,
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <span style={{ color: "#D32F2F", fontSize: 12 }}>{error}</span>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                style={{
                  padding: "4px 10px",
                  borderRadius: 8,
                  border: "1px solid #1C3F71",
                  backgroundColor: "#FFFFFF",
                  color: "#1C3F71",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: 12,
                }}
              >
                Réessayer
              </button>
            )}
          </div>
        )}
      </div>

      {loading && (!transactions || transactions.length === 0) && !error && (
        <p style={{ color: "#4A6A99", fontSize: 13 }}>Chargement…</p>
      )}

      {!loading && !error && (!transactions || transactions.length === 0) && (
        <p style={{ color: "#4A6A99", fontSize: 13 }}>
          Aucune transaction pour cet utilisateur.
        </p>
      )}

      {transactions && transactions.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "separate",
              borderSpacing: 0,
              fontSize: 12,
              color: "#1C3F71",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#E0E0E0" }}>
                {["Montant", "Type", "Statut", "Score", "Date"].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      padding: "9px 10px",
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
              {transactions.map((tx) => {
                const d = tx.timestamp ? new Date(tx.timestamp) : null;
                const dateStr =
                  d && !Number.isNaN(d.getTime())
                    ? d.toLocaleDateString("fr-FR")
                    : "—";
                const clickable = typeof onRowClick === "function";
                return (
                  <tr
                    key={tx.id}
                    onClick={() => clickable && onRowClick(tx)}
                    onMouseEnter={() => setHovered(tx.id)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      backgroundColor: hovered === tx.id ? "#FFF1E0" : "#FFFFFF",
                      cursor: clickable ? "pointer" : "default",
                    }}
                  >
                    <td style={{ padding: "10px", borderBottom: "1px solid #E0E0E0" }}>
                      {tx.amount != null
                        ? `${Number(tx.amount).toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })} ${tx.devise || ""}`
                        : "—"}
                    </td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #E0E0E0" }}>
                      {tx.typeTransaction || "—"}
                    </td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #E0E0E0" }}>
                      <UserStatusBadge status={tx.status} />
                    </td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #E0E0E0" }}>
                      <span style={{ color: scoreColor(tx.riskScore ?? 0), fontWeight: 700 }}>
                        {Math.round(tx.riskScore ?? 0)}%
                      </span>
                    </td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #E0E0E0" }}>
                      {dateStr}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
