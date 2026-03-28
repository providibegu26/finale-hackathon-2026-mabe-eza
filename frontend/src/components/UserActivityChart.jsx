import React from "react";

export function UserActivityChart({ series }) {
  if (!series || series.length === 0) {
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
        <h3 style={{ margin: 0, fontSize: 15, color: "#1C3F71" }}>
          Volume de transactions
        </h3>
        <p style={{ margin: "8px 0 0", fontSize: 12, color: "#4A6A99" }}>
          Pas assez de données pour un graphique (agrégation mensuelle depuis
          l’historique API).
        </p>
      </section>
    );
  }

  const max = series.reduce((m, item) => Math.max(m, item.value), 0) || 1;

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
      <h3 style={{ margin: 0, fontSize: 15, color: "#1C3F71" }}>
        Volume mensuel (utilisateur)
      </h3>
      <p style={{ margin: "5px 0 12px", fontSize: 12, color: "#4A6A99" }}>
        Basé sur les transactions renvoyées par l’API pour ce client
      </p>

      <div style={{ height: 180, display: "flex", alignItems: "flex-end", gap: 10 }}>
        {series.map((item) => (
          <div
            key={item.month}
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: "#1C3F71" }}>
              {item.value}
            </div>
            <div
              style={{
                width: "100%",
                maxWidth: 34,
                height: 120,
                borderRadius: 10,
                backgroundColor: "#FFF1E0",
                border: "1px solid #E0E0E0",
                display: "flex",
                alignItems: "flex-end",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${Math.max((item.value / max) * 100, 4)}%`,
                  backgroundColor: "rgba(238, 146, 33, 0.72)",
                }}
              />
            </div>
            <div
              style={{
                fontSize: 10,
                color: "#4A6A99",
                textAlign: "center",
                lineHeight: 1.2,
              }}
            >
              {item.month}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
