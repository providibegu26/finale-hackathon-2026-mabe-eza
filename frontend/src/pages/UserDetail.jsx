import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { User3DCard } from "../components/User3DCard";
import { UserTransactions } from "../components/UserTransactions";
import { UserActivityChart } from "../components/UserActivityChart";
import { getTransactions } from "../services/api";
import {
  normalizeTransaction,
  transactionsToMonthlySeries,
} from "../utils/transactions";

export function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getTransactions({
        userId: id,
        page: 1,
        pageSize: 80,
      });
      setTransactions((res.items || []).map(normalizeTransaction));
    } catch (e) {
      setTransactions([]);
      setError(e instanceof Error ? e.message : "Impossible de charger les données.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const displayName =
    transactions[0]?.userName || id || "Utilisateur";
  const subtitle =
    transactions.length > 0
      ? `${displayName} — ${transactions[0]?.villeOrigine || transactions[0]?.paysDestination || ""}`
      : error
      ? "Données indisponibles"
      : loading
      ? "Chargement…"
      : "Aucune transaction pour cet ID";

  const series = transactionsToMonthlySeries(transactions);

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
          border: "1px solid #E0E0E0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 20, color: "#1C3F71" }}>
            Détail utilisateur
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "#4A6A99" }}>
            {subtitle}
          </p>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 11,
              color: "#4A6A99",
              fontFamily: "monospace",
              wordBreak: "break-all",
            }}
          >
            {id}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/users")}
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
          Retour utilisateurs
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(300px, 1fr) minmax(0, 1.3fr)",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          <User3DCard />
          <UserActivityChart series={series} />
        </div>
        <div style={{ minWidth: 0 }}>
          <UserTransactions
            transactions={transactions}
            loading={loading}
            error={error}
            onRetry={load}
            onRowClick={(tx) => navigate(`/transactions/${tx.id}`)}
          />
        </div>
      </div>
    </section>
  );
}
