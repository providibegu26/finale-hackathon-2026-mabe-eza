/** Normalise les champs date / client pour l’UI (aligné API Prisma). */
export function normalizeTransaction(tx) {
  if (!tx || typeof tx !== "object") return tx;
  return {
    ...tx,
    timestamp: tx.createdAt || tx.timestamp,
  };
}

export function normalizeTransactionListResponse(res) {
  const items = (res.items || []).map(normalizeTransaction);
  return { ...res, items };
}

/**
 * Événements Socket : transaction:scored, premium:fraud-alert.
 * Tolère plusieurs formes de payload.
 */
export function socketPayloadToTransaction(payload) {
  if (!payload || typeof payload !== "object") return null;
  const id = payload.transactionId ?? payload.id;
  if (!id) return null;
  return normalizeTransaction({
    ...payload,
    id,
    userId: payload.userId,
    riskScore: payload.riskScore,
    status: payload.status,
    reasons: Array.isArray(payload.reasons) ? payload.reasons : [],
    typeTransaction: payload.typeTransaction ?? "—",
    amount: payload.amount ?? null,
    devise: payload.devise ?? "USD",
    userName: payload.userName,
    createdAt:
      payload.createdAt ||
      payload.timestamp ||
      new Date().toISOString(),
    requiresManualReview: payload.requiresManualReview,
  });
}

const STATUS_RANK = {
  FRAUD_CONFIRMED: 6,
  BLOCK: 5,
  VERIFY: 4,
  VERIFIED_BY_USER: 2,
  OK: 1,
};

export function worseTransactionStatus(a, b) {
  const ra = STATUS_RANK[a] ?? 0;
  const rb = STATUS_RANK[b] ?? 0;
  return rb > ra ? b : a;
}

/** Agrège une liste de transactions en « profils » pour la liste utilisateurs. */
export function aggregateUsersFromTransactions(items) {
  const map = new Map();
  for (const raw of items) {
    const tx = normalizeTransaction(raw);
    const uid = tx.userId;
    if (!uid) continue;
    let row = map.get(uid);
    if (!row) {
      row = {
        id: uid,
        name: tx.userName || uid,
        status: tx.status || "OK",
        riskScore: tx.riskScore ?? 0,
        location:
          tx.villeOrigine ||
          tx.paysDestination ||
          tx.villeDestination ||
          "—",
      };
      map.set(uid, row);
      continue;
    }
    row.name = tx.userName || row.name;
    row.riskScore = Math.max(row.riskScore, tx.riskScore ?? 0);
    row.status = worseTransactionStatus(row.status, tx.status || "OK");
    const loc =
      tx.villeOrigine ||
      tx.paysDestination ||
      tx.villeDestination;
    if (loc) row.location = loc;
  }
  return Array.from(map.values()).sort((a, b) =>
    b.riskScore - a.riskScore
  );
}

export function transactionsToMonthlySeries(transactions, maxMonths = 6) {
  const counts = new Map();
  for (const tx of transactions) {
    const d = new Date(tx.createdAt || tx.timestamp);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const entries = [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  const slice = entries.slice(-maxMonths);
  const labels = [
    "Jan",
    "Fév",
    "Mar",
    "Avr",
    "Mai",
    "Juin",
    "Juil",
    "Août",
    "Sep",
    "Oct",
    "Nov",
    "Déc",
  ];
  return slice.map(([ym, value]) => {
    const [, m] = ym.split("-");
    const mi = Math.max(0, Math.min(11, parseInt(m, 10) - 1));
    return {
      month: `${labels[mi]} ${ym.slice(0, 4)}`,
      value,
    };
  });
}
