import React from "react";

function KPIItem({ title, value, accent }) {
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        minWidth: 0,
        minHeight: 100,
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      <span
        style={{
          width: 10,
          height: 40,
          borderRadius: 999,
          backgroundColor: accent,
          flexShrink: 0,
        }}
      />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: 12,
            color: "#4A6A99",
            marginBottom: 4,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          title={title}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#1C3F71",
            lineHeight: 1.05,
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

export function KPICards({ aiStats, disputeStats, loading, error, onRetry }) {
  if (error) {
    return (
      <section
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 16,
          border: "1px solid #E0E0E0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          boxSizing: "border-box",
        }}
      >
        <span style={{ color: "#D32F2F", fontSize: 14 }}>{error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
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
        )}
      </section>
    );
  }

  if (loading && !aiStats) {
    return (
      <div
        style={{
          fontSize: 13,
          color: "#4A6A99",
          padding: "16px 0",
        }}
      >
        Chargement des indicateurs…
      </div>
    );
  }

  const by = aiStats?.byStatus || {};
  const blockRate =
    typeof aiStats?.blockRate === "number"
      ? `${(aiStats.blockRate * 100).toFixed(1)}%`
      : "—";

  const items = [
    {
      title: "Transactions analysées (total)",
      value: String(aiStats?.totalTransactions ?? "—"),
      accent: "#EE9221",
    },
    {
      title: "Aujourd’hui",
      value: String(aiStats?.todayCount ?? "—"),
      accent: "#1C3F71",
    },
    {
      title: "Bloquées",
      value: String(by.BLOCK ?? 0),
      accent: "#D32F2F",
    },
    {
      title: "Taux de blocage",
      value: blockRate,
      accent: "#FFBF00",
    },
    {
      title: "Score risque moyen",
      value: `${Math.round(aiStats?.averageRiskScore ?? 0)}%`,
      accent: "#388E3C",
    },
    {
      title: "Signalements (disputes)",
      value: String(disputeStats?.total ?? "—"),
      accent: "#4A6A99",
    },
  ];

  return (
    <div className="kpi-grid">
      {items.map((item) => (
        <KPIItem
          key={item.title}
          title={item.title}
          value={item.value}
          accent={item.accent}
        />
      ))}
    </div>
  );
}
