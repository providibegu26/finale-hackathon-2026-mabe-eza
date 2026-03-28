import React, { useCallback, useEffect, useState } from "react";
import { UsersTable } from "../components/UsersTable";
import { getTransactions } from "../services/api";
import { aggregateUsersFromTransactions } from "../utils/transactions";

export function Users({ onUserClick }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getTransactions({ page: 1, pageSize: 100 });
      setUsers(aggregateUsersFromTransactions(res.items || []));
    } catch (e) {
      setUsers([]);
      setError(e instanceof Error ? e.message : "Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, color: "#1C3F71" }}>
          Gestion des utilisateurs
        </h2>
        <p style={{ margin: "6px 0 0", fontSize: 13, color: "#4A6A99" }}>
          Profils dérivés des transactions récentes (pas de GET /users sur ce backend).
        </p>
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
              onClick={load}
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
        {loading && !error && (
          <p style={{ margin: "10px 0 0", fontSize: 13, color: "#4A6A99" }}>
            Chargement…
          </p>
        )}
      </div>

      {!loading && !error && users.length === 0 && (
        <p style={{ fontSize: 13, color: "#4A6A99" }}>Aucun utilisateur dérivé des transactions.</p>
      )}

      {!loading && !error && users.length > 0 && (
        <UsersTable users={users} onUserClick={onUserClick} />
      )}
    </section>
  );
}
