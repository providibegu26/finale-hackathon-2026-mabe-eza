import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TransactionsTable } from "../components/TransactionsTable";
import { getTransactions } from "../services/api";
import { normalizeTransaction } from "../utils/transactions";

export function ReviewsQueue() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("VERIFY");
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const res = await getTransactions({
          page,
          pageSize: 20,
          status: statusFilter,
        });
        setItems((res.items || []).map(normalizeTransaction));
        setPagination(res.pagination || null);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Impossible de charger la file d’attente."
        );
      } finally {
        setLoading(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        minHeight: 0,
        flex: 1,
        width: "100%",
        minWidth: 0,
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 16,
          border: "1px solid #E0E0E0",
          boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, color: "#1C3F71" }}>
          Cas à traiter
        </h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {["VERIFY", "BLOCK"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                border: statusFilter === s ? "2px solid #EE9221" : "1px solid #E0E0E0",
                backgroundColor: statusFilter === s ? "#FFF1E0" : "#FFFFFF",
                color: "#1C3F71",
                fontWeight: statusFilter === s ? 700 : 600,
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              {s === "VERIFY" ? "À vérifier" : "Bloquées"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <TransactionsTable
          data={items}
          pagination={pagination}
          loading={loading}
          error={error}
          heading="File filtrée"
          onRetry={() => load(pagination?.page || 1)}
          onPageChange={(p) => load(p)}
          onRowClick={(tx) => navigate(`/transactions/${tx.id}`)}
        />
      </div>
    </section>
  );
}
