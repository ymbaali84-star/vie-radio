const ADMIN_API = "https://analyticsadmin.googleapis.com/v1beta";
const DATA_API = "https://analyticsdata.googleapis.com/v1beta";

/**
 * Jeton du compte Google Analytics partagé (lecture seule). Renvoie une chaîne vide
 * quand le compte n'est pas encore autorisé : l'écran affiche alors l'état « non connecté »
 * au lieu d'une erreur.
 */
export async function googleAnalyticsToken(base44) {
  try {
    const connection = await base44.asServiceRole.connectors.getConnection("google_analytics");
    return connection?.accessToken || "";
  } catch {
    return "";
  }
}

// L'API accepte « properties/123 » comme « 123 ».
function normalizePropertyId(raw) {
  return String(raw || "").replace(/^properties\//, "").trim();
}

/** Propriétés Analytics visibles par le compte connecté. */
export async function listGaProperties(token) {
  const response = await fetch(`${ADMIN_API}/accountSummaries?pageSize=200`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`Google Analytics ${response.status}`);
  const body = await response.json();
  return (body.accountSummaries || []).flatMap((account) =>
    (account.propertySummaries || []).map((property) => ({
      id: normalizePropertyId(property.property),
      name: property.displayName || property.property,
      account: account.displayName || "",
    }))
  );
}

/** Visiteurs actifs sur les 30 dernières minutes (fenêtre du temps réel Google Analytics). */
export async function gaRealtimeReport(token, rawPropertyId) {
  const response = await fetch(
    `${DATA_API}/properties/${normalizePropertyId(rawPropertyId)}:runRealtimeReport`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ metrics: [{ name: "activeUsers" }] }),
    }
  );
  if (!response.ok) throw new Error(`Google Analytics ${response.status}`);
  const body = await response.json();
  return { activeUsers: Number(body.rows?.[0]?.metricValues?.[0]?.value || 0) };
}

/** Visiteurs actifs par jour sur les N derniers jours, dans le fuseau de la propriété. */
export async function gaDailyReport(token, rawPropertyId, days = 28) {
  const response = await fetch(
    `${DATA_API}/properties/${normalizePropertyId(rawPropertyId)}:runReport`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        dateRanges: [{ startDate: `${days - 1}daysAgo`, endDate: "today" }],
        dimensions: [{ name: "date" }],
        metrics: [{ name: "activeUsers" }],
        orderBys: [{ dimension: { dimensionName: "date" } }],
        limit: days + 5,
      }),
    }
  );
  if (!response.ok) throw new Error(`Google Analytics ${response.status}`);
  const body = await response.json();
  const rows = (body.rows || []).map((row) => {
    const raw = row.dimensionValues?.[0]?.value || "";
    const date =
      raw.length === 8 ? `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}` : raw;
    return { date, users: Number(row.metricValues?.[0]?.value || 0) };
  });
  return { rows, timeZone: body.metadata?.timeZone || "" };
}