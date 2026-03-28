import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTransactions } from "../services/api";
import { subscribeToFraudSocket } from "../services/socket";
import { normalizeTransaction, socketPayloadToTransaction } from "../utils/transactions";

function statusColor(status) {
  if (status === "BLOCK" || status === "FRAUD_CONFIRMED") return "#D32F2F";
  if (status === "VERIFY") return "#FFBF00";
  return "#1C3F71";
}

function transactionToAlert(tx) {
  const t = normalizeTransaction(tx);
  const when = t.timestamp ? new Date(t.timestamp) : new Date();
  const amountStr =
    t.amount != null
      ? `${Number(t.amount).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })} ${t.devise || ""}`.trim()
      : "—";
  return {
    id: t.id,
    client: t.userName || t.userId || "—",
    amount: amountStr,
    type: t.typeTransaction || "—",
    score: Math.round(t.riskScore ?? 0),
    status: t.status || "—",
    time: when.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    sortKey: when.getTime(),
  };
}

function mergeAlertLists(verifyItems, blockItems) {
  const map = new Map();
  for (const tx of [...verifyItems, ...blockItems]) {
    const t = normalizeTransaction(tx);
    if (!t.id) continue;
    const prev = map.get(t.id);
    const tTime = new Date(t.timestamp || 0).getTime();
    const pTime = prev ? new Date(prev.timestamp || 0).getTime() : -1;
    if (!prev || tTime >= pTime) map.set(t.id, t);
  }
  return [...map.values()]
    .map(transactionToAlert)
    .sort((a, b) => b.sortKey - a.sortKey);
}

export function Notifications() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [newIds, setNewIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const listRef = useRef(null);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [v, b] = await Promise.all([
        getTransactions({ page: 1, pageSize: 80, status: "VERIFY" }),
        getTransactions({ page: 1, pageSize: 80, status: "BLOCK" }),
      ]);
      const merged = mergeAlertLists(v.items || [], b.items || []);
      setAlerts(merged);
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Impossible de charger les alertes.";
      setError(msg);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const prependFromSocket = useCallback((rawPayload) => {
    const tx = socketPayloadToTransaction(rawPayload);
    if (!tx || !tx.id) return;
    const st = tx.status;
    if (st !== "VERIFY" && st !== "BLOCK" && st !== "FRAUD_CONFIRMED") return;

    const alert = transactionToAlert(tx);
    setAlerts((prev) => {
      const rest = prev.filter((a) => a.id !== alert.id);
      return [alert, ...rest].slice(0, 80);
    });
    setNewIds((prev) => {
      const copy = new Set(prev);
      copy.add(alert.id);
      return copy;
    });
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    window.setTimeout(() => {
      setNewIds((prev) => {
        const copy = new Set(prev);
        copy.delete(alert.id);
        return copy;
      });
    }, 900);
  }, []);

  useEffect(() => {
    let unsub;
    subscribeToFraudSocket({
      onTransactionScored: prependFromSocket,
      onPremiumFraudAlert: prependFromSocket,
    })
      .then((fn) => {
        unsub = fn;
      })
      .catch(() => {});

    return () => {
      if (unsub) unsub();
    };
  }, [prependFromSocket]);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
          border: "1px solid #E0E0E0",
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, color: "#1C3F71" }}>
          Alertes fraude en temps réel
        </h2>
        {error && (
          <div
            style={{
              marginTop: 12,
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span style={{ color: "#D32F2F", fontSize: 13 }}>{error}</span>
            <button
              type="button"
              onClick={loadAlerts}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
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
      </div>

      <div
        ref={listRef}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 12,
          boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
          border: "1px solid #E0E0E0",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          overflowY: "auto",
          minHeight: 0,
          maxHeight: "calc(100vh - 250px)",
        }}
      >
        {loading && alerts.length === 0 && !error && (
          <p style={{ margin: 12, color: "#4A6A99", fontSize: 13 }}>
            Chargement des alertes…
          </p>
        )}
        {!loading && alerts.length === 0 && !error && (
          <p style={{ margin: 12, color: "#4A6A99", fontSize: 13 }}>
            Aucune alerte VERIFY ou BLOCK pour le moment.
          </p>
        )}
        {alerts.map((alert) => {
          const isNew = newIds.has(alert.id);
          return (
            <div
              key={alert.id}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(`/transactions/${alert.id}`);
                }
              }}
              onClick={() => navigate(`/transactions/${alert.id}`)}
              style={{
                border: "1px solid #E0E0E0",
                borderRadius: 14,
                padding: "12px 14px",
                cursor: "pointer",
                backgroundColor: isNew ? "#FFF1E0" : "#FFFFFF",
                opacity: isNew ? 0 : 1,
                transform: isNew ? "translateY(-6px)" : "translateY(0)",
                transition:
                  "background-color 0.25s ease-in-out, transform 0.4s ease-in-out, opacity 0.45s ease-in-out",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#FFF1E0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = isNew ? "#FFF1E0" : "#FFFFFF";
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.4fr 1fr 1fr 1fr 0.9fr 0.8fr",
                  gap: 10,
                  alignItems: "center",
                  fontSize: 12,
                  color: "#1C3F71",
                }}
              >
                <span>{alert.client}</span>
                <span>{alert.amount}</span>
                <span>{alert.type}</span>
                <span style={{ fontWeight: 700 }}>{alert.score}%</span>
                <span
                  style={{
                    color: statusColor(alert.status),
                    fontWeight: 700,
                  }}
                >
                  {alert.status}
                </span>
                <span style={{ color: "#4A6A99" }}>{alert.time}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
