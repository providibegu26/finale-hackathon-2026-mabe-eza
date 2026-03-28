import React from "react";

export function Reports() {
  return (
    <section
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        border: "1px solid #E0E0E0",
        boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        maxWidth: 720,
      }}
    >
      <h2 style={{ margin: 0, fontSize: 20, color: "#1C3F71" }}>
        Rapports & exports
      </h2>
      <p style={{ margin: "8px 0 16px", fontSize: 13, color: "#4A6A99" }}>
        Synthèses périodiques et exports pour la conformité (à connecter au backend).
      </p>
      <ul style={{ margin: 0, paddingLeft: 20, color: "#1C3F71", fontSize: 13, lineHeight: 1.7 }}>
        <li>Rapport mensuel des transactions par statut (OK / VERIFY / BLOCK)</li>
        <li>Export CSV des alertes sur une période</li>
        <li>Journal des réentraînements modèle IA</li>
      </ul>
    </section>
  );
}
