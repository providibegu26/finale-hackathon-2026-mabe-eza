import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTransactionById } from "../services/api";
import { StatusBadge } from "../components/StatusBadge";
import { normalizeTransaction } from "../utils/transactions";

export function TransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tx, setTx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const raw = await getTransactionById(id);
      setTx(normalizeTransaction(raw));
    } catch (e) {
      setTx(null);
      setError(e instanceof Error ? e.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = tx
    ? [
        ["Client", tx.userName || tx.userId || "—"],
        ["User ID", tx.userId || "—"],
        ["Montant", `${tx.amount ?? "—"} ${tx.devise || ""}`.trim()],
        ["Type", tx.typeTransaction || "—"],
        ["Canal", tx.canalTransaction || "—"],
        ["Statut", tx.status],
        ["Score risque", `${tx.riskScore ?? "—"}%`],
        [
          "Révision manuelle",
          tx.requiresManualReview ? "Oui" : "Non",
        ],
        ["Compte", tx.accountType || tx.typeCompte || "—"],
        ["Pays / villes", `${tx.paysDestination || "—"} — ${tx.villeOrigine || ""} → ${tx.villeDestination || ""}`],
        ["International", tx.transactionInternationale ? "Oui" : "Non"],
        ["Appareil / réseau", `${tx.typeAppareil || "—"} / ${tx.typeReseau || "—"}`],
        ["IP", tx.ipAddress || "—"],
        ["Horodatage", tx.timestamp ? new Date(tx.timestamp).toLocaleString("fr-FR") : "—"],
      ]
    : [];

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
          border: "1px solid #E0E0E0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 20, color: "#1C3F71" }}>
            Détail transaction
          </h2>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 12,
              color: "#4A6A99",
              fontFamily: "monospace",
              wordBreak: "break-all",
            }}
          >
            {id}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => navigate("/notifications")}
            style={{
              border: "1px solid #E0E0E0",
              backgroundColor: "#FFFFFF",
              color: "#1C3F71",
              borderRadius: 10,
              padding: "8px 12px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Alertes
          </button>
          <button
            type="button"
            onClick={() => navigate("/transactions")}
            style={{
              border: "1px solid #E0E0E0",
              backgroundColor: "#FFFFFF",
              color: "#1C3F71",
              borderRadius: 10,
              padding: "8px 12px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Liste transactions
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: 14,
            border: "1px solid #D32F2F",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ color: "#D32F2F", fontSize: 14 }}>{error}</span>
          <button
            type="button"
            onClick={load}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              border: "1px solid #1C3F71",
              backgroundColor: "#FFFFFF",
              color: "#1C3F71",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Réessayer
          </button>
        </div>
      )}

      {loading && !tx && !error && (
        <p style={{ color: "#4A6A99", fontSize: 14 }}>Chargement…</p>
      )}

      {tx && (
        <>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 16,
              border: "1px solid #E0E0E0",
            }}
          >
            <h3 style={{ margin: "0 0 12px", fontSize: 15, color: "#1C3F71" }}>
              Raisons / facteurs
            </h3>
            {Array.isArray(tx.reasons) && tx.reasons.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: 20, color: "#1C3F71", fontSize: 13 }}>
                {tx.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              <p style={{ margin: 0, color: "#4A6A99", fontSize: 13 }}>Aucune raison listée.</p>
            )}
          </div>

          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 16,
              border: "1px solid #E0E0E0",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 13,
                color: "#1C3F71",
              }}
            >
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k}>
                    <td
                      style={{
                        padding: "8px 10px",
                        borderBottom: "1px solid #F0F0F0",
                        color: "#4A6A99",
                        width: "32%",
                        verticalAlign: "top",
                      }}
                    >
                      {k}
                    </td>
                    <td
                      style={{
                        padding: "8px 10px",
                        borderBottom: "1px solid #F0F0F0",
                        wordBreak: "break-word",
                      }}
                    >
                      {k === "Statut" ? <StatusBadge status={v} /> : v}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
