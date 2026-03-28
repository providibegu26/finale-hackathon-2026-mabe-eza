import React from "react";

export function AIControlCard({ onRetrain, loading, lastMessage, error }) {
  return (
    <section
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        border: "1px solid #E0E0E0",
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            Supervision IA anti-fraude
          </h2>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 12,
              color: "#4A6A99",
            }}
          >
            Déclenchez un nouveau ré-entrainement du modèle.
          </p>
        </div>
        <button
          type="button"
          onClick={onRetrain}
          disabled={loading}
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            border: "none",
            backgroundColor: loading ? "#F3AB54" : "#EE9221",
            color: "#FFFFFF",
            fontWeight: 600,
            fontSize: 13,
            cursor: loading ? "not-allowed" : "pointer",
            boxShadow: "0 0 0 1px #C07318",
          }}
        >
          {loading ? "Ré-entrainement en cours..." : "Réentraîner l’IA"}
        </button>
      </div>

      {lastMessage && !error && (
        <div
          style={{
            marginTop: 4,
            padding: "6px 10px",
            borderRadius: 8,
            backgroundColor: "#FFF1E0",
            border: "1px solid #F3AB54",
            fontSize: 12,
            color: "#1C3F71",
          }}
        >
          {lastMessage}
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: 4,
            padding: "6px 10px",
            borderRadius: 8,
            backgroundColor: "#FFF1E0",
            border: "1px solid #D32F2F",
            fontSize: 12,
            color: "#D32F2F",
          }}
        >
          {error}
        </div>
      )}
    </section>
  );
}

