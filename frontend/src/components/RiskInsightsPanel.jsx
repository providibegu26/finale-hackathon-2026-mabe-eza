import React, { useEffect, useState, useCallback } from "react";
import { getAiStatsTimeline } from "../services/api";

const STATUS_COLORS = {
  OK: "rgba(56, 142, 60, 0.72)",
  VERIFY: "rgba(255, 191, 0, 0.62)",
  BLOCK: "rgba(211, 47, 47, 0.55)",
  VERIFIED_BY_USER: "rgba(28, 63, 113, 0.45)",
  FRAUD_CONFIRMED: "rgba(120, 20, 20, 0.65)",
};

function describeArc(x, y, radius, startAngle, endAngle) {
  const start = {
    x: x + radius * Math.cos((Math.PI / 180) * startAngle),
    y: y + radius * Math.sin((Math.PI / 180) * startAngle),
  };
  const end = {
    x: x + radius * Math.cos((Math.PI / 180) * endAngle),
    y: y + radius * Math.sin((Math.PI / 180) * endAngle),
  };
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${x} ${y} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;
}

function parseTimelinePayload(data) {
  if (!data) return [];
  const raw = Array.isArray(data)
    ? data
    : data.points ||
      data.data ||
      data.series ||
      data.items ||
      [];
  return raw
    .map((x, i) => ({
      label:
        x.label ||
        x.month ||
        x.period ||
        x.date ||
        x.bucket ||
        String(i + 1),
      value: Number(x.value ?? x.count ?? x.total ?? x.n ?? 0),
    }))
    .filter((x) => !Number.isNaN(x.value));
}

function PieChart({ slices }) {
  const total = slices.reduce((sum, item) => sum + item.value, 0);
  if (total <= 0) {
    return (
      <p style={{ margin: 0, fontSize: 12, color: "#4A6A99" }}>
        Aucune donnée de répartition.
      </p>
    );
  }
  let angleCursor = -90;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        width: "100%",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 168,
          aspectRatio: "1",
          flexShrink: 0,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 150 150"
          style={{ display: "block" }}
          aria-hidden="true"
        >
          {slices.map((slice) => {
            const angle = (slice.value / total) * 360;
            const path = describeArc(75, 75, 62, angleCursor, angleCursor + angle);
            angleCursor += angle;
            return <path key={slice.key} d={path} fill={slice.color} />;
          })}
          <circle cx="75" cy="75" r="28" fill="#FFFFFF" />
        </svg>
      </div>

      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {slices.map((item) => (
          <div
            key={item.key}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              fontSize: 11,
              color: "#1C3F71",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: item.color,
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.key}
              </span>
            </span>
            <strong style={{ fontSize: 11, flexShrink: 0 }}>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RiskInsightsPanel({ aiStats, disputeStats }) {
  const [timeline, setTimeline] = useState([]);
  const [timelineError, setTimelineError] = useState(null);

  const loadTimeline = useCallback(async () => {
    try {
      const data = await getAiStatsTimeline();
      setTimeline(parseTimelinePayload(data));
      setTimelineError(null);
    } catch (e) {
      setTimeline([]);
      setTimelineError(
        e instanceof Error ? e.message : "Timeline indisponible"
      );
    }
  }, []);

  useEffect(() => {
    loadTimeline();
  }, [loadTimeline]);

  const byStatus = aiStats?.byStatus || {};
  const pieSlices = Object.entries(byStatus)
    .filter(([, v]) => Number(v) > 0)
    .map(([key, value]) => ({
      key,
      value: Number(value),
      color: STATUS_COLORS[key] || "rgba(74, 106, 153, 0.5)",
    }));

  const disputeBy = disputeStats?.byStatus || {};
  const disputeEntries = Object.entries(disputeBy).filter(
    ([, v]) => Number(v) > 0
  );

  const maxHist =
    timeline.length > 0
      ? timeline.reduce((acc, curr) => Math.max(acc, curr.value), 0)
      : disputeEntries.length > 0
      ? Math.max(...disputeEntries.map(([, v]) => Number(v)), 1)
      : 1;

  return (
    <section
      className="risk-insights-panel"
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        border: "1px solid #E0E0E0",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div style={{ flexShrink: 0, marginBottom: 12 }}>
        <h3
          style={{
            margin: 0,
            fontSize: 15,
            color: "#1C3F71",
          }}
        >
          Répartition des statuts (IA)
        </h3>
      </div>

      <div className="risk-insights-panel__scroll">
        <div className="risk-insights-panel__pie-wrap">
          <PieChart slices={pieSlices} />
        </div>

        <div className="risk-insights-panel__histogram-wrap">
          <div>
            <h3 style={{ margin: 0, fontSize: 14, color: "#1C3F71" }}>
              {timeline.length > 0
                ? "Activité (timeline IA)"
                : "Signalements par statut"}
            </h3>
            <p style={{ margin: "4px 0 12px", fontSize: 11, color: "#4A6A99" }}>
              {timeline.length > 0
                ? "Série renvoyée par /ai/stats/timeline"
                : timelineError
                ? `Timeline : ${timelineError} — vue disputes/stats`
                : "Source : GET /disputes/stats"}
            </p>
          </div>

          <div
            style={{
              width: "100%",
              overflowX: "auto",
              overflowY: "hidden",
              paddingBottom: 6,
              minHeight: 148,
            }}
          >
            <div
              style={{
                minHeight: 132,
                display: "flex",
                alignItems: "flex-end",
                gap: 10,
                paddingTop: 6,
                minWidth: "min-content",
              }}
            >
              {(timeline.length > 0 ? timeline : disputeEntries).map((item) => {
                const label = Array.isArray(item) ? item[0] : item.label;
                const value = Array.isArray(item) ? Number(item[1]) : item.value;
                return (
                  <div
                    key={label}
                    style={{
                      flex: "0 0 auto",
                      minWidth: 48,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <div style={{ fontSize: 10, color: "#1C3F71", fontWeight: 600 }}>
                      {value}
                    </div>
                    <div
                      style={{
                        width: "100%",
                        maxWidth: 28,
                        height: 80,
                        borderRadius: 8,
                        backgroundColor: "rgba(224, 224, 224, 0.35)",
                        border: "1px solid #E0E0E0",
                        display: "flex",
                        alignItems: "flex-end",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: `${Math.max((value / maxHist) * 100, 4)}%`,
                          backgroundColor: "rgba(238, 146, 33, 0.65)",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "#4A6A99",
                        textAlign: "center",
                        lineHeight: 1.15,
                        wordBreak: "break-word",
                        maxWidth: 56,
                      }}
                    >
                      {label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {timeline.length === 0 && disputeEntries.length === 0 && (
            <p style={{ margin: "8px 0 0", fontSize: 11, color: "#4A6A99" }}>
              Pas encore de barres à afficher.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
