import { secrets } from "base44:runtime";

// Endpoints officiels SasPay (https://docs.saspay.me). Une clé de test
// (sk_test_) doit interroger l'environnement sandbox, une clé live l'API de production.
const LIVE_BASE = "https://api.saspay.me/api/v1";
const SANDBOX_BASE = "https://sandbox-api.saspay.me/api/v1";

const TOLERANCE_SECONDS = 300;

export function saspayApiKey() {
  const key = secrets.get("SASPAY_API_KEY");
  if (!key) throw Object.assign(new Error("SASPAY_NOT_CONFIGURED"), { code: "SASPAY_NOT_CONFIGURED" });
  return key;
}

const baseUrl = (key) => (String(key).startsWith("sk_test_") ? SANDBOX_BASE : LIVE_BASE);

/** Appel serveur à l'API SasPay. La clé ne quitte jamais le serveur. */
export async function saspayFetch(path, { method = "GET", body, key } = {}) {
  const apiKey = key || saspayApiKey();
  const response = await fetch(`${baseUrl(apiKey)}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const raw = await response.text();
  let payload = null;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }
  return { ok: response.ok, status: response.status, payload };
}

// Comparaison en temps constant : une comparaison classique laisserait fuiter
// la signature attendue par mesure du temps de réponse.
function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Vérifie un webhook SasPay : âge de l'horodatage (5 min) puis HMAC-SHA256
 * calculé sur `${timestamp}.${corps brut}` avec le secret de signature.
 */
export async function verifyWebhookSignature(rawBody, signature, timestamp, secret) {
  if (!secret || !signature || !timestamp) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > TOLERANCE_SECONDS) return false;

  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(`${timestamp}.${rawBody}`));
  const expected = Array.from(new Uint8Array(mac))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return timingSafeEqual(expected, String(signature).trim().toLowerCase());
}