import React from "react";
import { StatusBadge } from "./StatusBadge";
import { Pagination } from "./Pagination";

function RiskBar({ score }) {
  const value = typeof score === "number" ? Math.max(0, Math.min(100, score)) : 0;

  let color = "#388E3C";
  if (value >= 70) color = "#D32F2F";
  else if (value >= 40) color = "#FFBF00";

  return (
    <div
      style={{
        width: 100,
        height: 16,
        borderRadius: 999,
        backgroundColor: "#FFF1E0",
        border: "1px solid #F3AB54",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${value}%`,
          backgroundColor: color,
        }}
      />
      <span
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: 11,
          fontWeight: 600,
          color: "#1C3F71",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {value}%
      </span>
    </div>
  );
}

export function TransactionsTable({
  data,
  pagination,
  loading,
  error,
  onRetry,
  onPageChange,
  onRowClick,
  heading = "Transactions analysées",
}) {
  return (
    <section className="table-container">
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexShrink: 0,
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: 16,
              color: "#1C3F71",
            }}
          >
            {heading}
          </h2>
        </div>
      </header>

      {error && (
        <div
          style={{
            flexShrink: 0,
            padding: "8px 10px",
            borderRadius: 8,
            backgroundColor: "#FFF1E0",
            border: "1px solid #D32F2F",
            fontSize: 13,
            color: "#D32F2F",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              style={{
                padding: "4px 10px",
                borderRadius: 6,
                border: "1px solid #D32F2F",
                backgroundColor: "#FFFFFF",
                color: "#D32F2F",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Réessayer
            </button>
          )}
        </div>
      )}

      <div className="table-wrapper">
        <table
          className="dashboard-transactions-table"
          style={{
            fontSize: 12,
            color: "#1C3F71",
          }}
        >
          <colgroup>
            <col className="tx-col-client" />
            <col className="tx-col-amount" />
            <col className="tx-col-type" />
            <col className="tx-col-status" />
            <col className="tx-col-score" />
            <col className="tx-col-reasons" />
            <col className="tx-col-time" />
          </colgroup>
          <thead>
            <tr
              style={{
                backgroundColor: "#FFF1E0",
              }}
            >
              <th
                className="tx-align-left tx-cell-ellipsis"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                }}
              >
                Client
              </th>
              <th
                className="tx-align-right"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                Montant
              </th>
              <th
                className="tx-align-left tx-cell-ellipsis"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                }}
              >
                Type
              </th>
              <th
                className="tx-align-center"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                Statut
              </th>
              <th
                className="tx-align-center"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                Score risque
              </th>
              <th
                className="tx-align-left tx-cell-ellipsis"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                }}
              >
                Raisons
              </th>
              <th
                className="tx-align-left tx-cell-ellipsis"
                style={{
                  borderBottom: "1px solid #E0E0E0",
                  fontWeight: 600,
                }}
              >
                Horodatage
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && (!data || data.length === 0) && (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    padding: 20,
                    textAlign: "center",
                    color: "#4A6A99",
                  }}
                >
                  Chargement des transactions...
                </td>
              </tr>
            )}

            {!loading && data && data.length === 0 && !error && (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    padding: 20,
                    textAlign: "center",
                    color: "#4A6A99",
                  }}
                >
                  Aucune transaction à afficher pour le moment.
                </td>
              </tr>
            )}

            {data &&
              data.map((tx) => {
                const reasonsJoined =
                  Array.isArray(tx.reasons) && tx.reasons.length > 0
                    ? tx.reasons.join(" · ")
                    : "";
                return (
                <tr
                  key={tx.id}
                  onClick={onRowClick ? () => onRowClick(tx) : undefined}
                  style={
                    onRowClick
                      ? { cursor: "pointer" }
                      : undefined
                  }
                >
                  <td
                    className="tx-align-left tx-cell-ellipsis"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                    title={
                      [tx.userName, tx.userId].filter(Boolean).join(" — ") ||
                      undefined
                    }
                  >
                    {tx.userName || tx.client || tx.userId || "—"}
                  </td>
                  <td
                    className="tx-align-right tx-cell-ellipsis"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                    title={
                      tx.amount != null
                        ? `${tx.amount} ${tx.devise || ""}`
                        : undefined
                    }
                  >
                    <span style={{ fontWeight: 600 }}>
                      {tx.amount?.toLocaleString(undefined, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}{" "}
                      {tx.devise}
                    </span>
                  </td>
                  <td
                    className="tx-align-left tx-cell-ellipsis"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                    title={tx.typeTransaction || undefined}
                  >
                    {tx.typeTransaction}
                  </td>
                  <td
                    className="tx-align-center"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <StatusBadge status={tx.status} />
                    </div>
                  </td>
                  <td
                    className="tx-align-center"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <RiskBar score={tx.riskScore} />
                    </div>
                  </td>
                  <td
                    className="tx-align-left tx-cell-ellipsis"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                    title={reasonsJoined || undefined}
                  >
                    {reasonsJoined ? (
                      <span
                        style={{
                          display: "block",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {reasonsJoined}
                      </span>
                    ) : (
                      <span style={{ color: "#4A6A99", fontSize: 11 }}>
                        -
                      </span>
                    )}
                  </td>
                  <td
                    className="tx-align-left tx-cell-ellipsis"
                    style={{ borderBottom: "1px solid #F5F5F5" }}
                    title={
                      tx.timestamp
                        ? new Date(tx.timestamp).toLocaleString()
                        : undefined
                    }
                  >
                    {tx.timestamp
                      ? new Date(tx.timestamp).toLocaleString()
                      : "-"}
                  </td>
                </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <div style={{ flexShrink: 0 }}>
        <Pagination
          pagination={pagination}
          onPageChange={onPageChange}
          loading={loading}
        />
      </div>
    </section>
  );
}

