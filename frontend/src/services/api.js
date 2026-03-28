const DEFAULT_ORIGIN = "https://bankfraud.loophole.site";
const CONFIG_PATH = "/bankapi/config";

function configUrl() {
  const base = (
    process.env.REACT_APP_API_BASE_URL || DEFAULT_ORIGIN
  ).replace(/\/$/, "");
  return `${base}${CONFIG_PATH}`;
}

let cachedConfig = null;

export function invalidateConfigCache() {
  cachedConfig = null;
}

export async function getConfig() {
  if (cachedConfig) return cachedConfig;
  const cfg = await fetchJson(configUrl());
  cachedConfig = cfg;
  return cfg;
}

/** {publicBaseUrl}/{apiPrefix}/{apiVersion} sans slash final */
export function buildVersionedApiBase(config) {
  if (config.apiVersionedUrl) {
    return String(config.apiVersionedUrl).replace(/\/$/, "");
  }
  const origin = (config.publicBaseUrl || DEFAULT_ORIGIN).replace(/\/$/, "");
  const prefixRaw = config.apiPrefix || "/bankapi";
  const prefix = prefixRaw.startsWith("/") ? prefixRaw : `/${prefixRaw}`;
  const ver = String(config.apiVersion || "v1").replace(/^\//, "");
  return `${origin}${prefix}/${ver}`;
}

async function fetchJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
  } catch {
    throw new Error("Failed to fetch");
  }

  if (!response.ok) {
    let message = `Erreur réseau (${response.status})`;
    try {
      const data = await response.json();
      if (data && data.message) message = data.message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  return response.json();
}

export async function getTransactions({
  page = 1,
  pageSize = 20,
  status,
  userId,
} = {}) {
  const config = await getConfig();
  const base =
    config.endpoints?.transactions ||
    `${buildVersionedApiBase(config)}/transactions`;
  const url = new URL(base);
  url.searchParams.set("page", page);
  url.searchParams.set("pageSize", pageSize);
  if (status) url.searchParams.set("status", status);
  if (userId) url.searchParams.set("userId", userId);
  return fetchJson(url.toString());
}

export async function getTransactionById(id) {
  const config = await getConfig();
  const base =
    config.endpoints?.transactions ||
    `${buildVersionedApiBase(config)}/transactions`;
  const root = String(base).replace(/\/$/, "");
  return fetchJson(`${root}/${encodeURIComponent(id)}`);
}

export async function getAiStats() {
  const config = await getConfig();
  const url =
    config.endpoints?.aiStats ||
    `${buildVersionedApiBase(config)}/ai/stats`;
  return fetchJson(url);
}

export async function getDisputeStats() {
  const config = await getConfig();
  const url =
    config.endpoints?.disputeStats ||
    `${buildVersionedApiBase(config)}/disputes/stats`;
  return fetchJson(url);
}

/** Séries temporelles pour le panneau latéral (format tolérant). */
export async function getAiStatsTimeline() {
  const config = await getConfig();
  const url =
    config.endpoints?.aiTimeline ||
    `${buildVersionedApiBase(config)}/ai/stats/timeline`;
  return fetchJson(url);
}

export async function retrainModel() {
  const config = await getConfig();
  const url =
    config.endpoints?.mlRetrain ||
    `${buildVersionedApiBase(config)}/ml/retrain`;
  return fetchJson(url, {
    method: "POST",
    body: JSON.stringify({
      initiatedBy: "admin-dashboard",
      source: "dashboard_button",
    }),
  });
}
