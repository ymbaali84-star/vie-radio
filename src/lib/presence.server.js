import { getRequest } from "@tanstack/react-start/server";

// Le lecteur envoie un signe de vie toutes les 30 s : au-delà de 90 s sans signe,
// l'auditeur n'est plus compté (application fermée, réseau coupé, écoute arrêtée).
export const ACTIVE_WINDOW_MS = 90 * 1000;
// Les sessions abandonnées sont effacées au bout de 2 h pour ne pas gonfler la table.
export const STALE_AFTER_MS = 2 * 60 * 60 * 1000;
// Une session ne peut pas être rafraîchie indéfiniment : au-delà, elle est remplacée.
const MAX_SESSION_MS = 4 * 60 * 60 * 1000;

// Plafond global : une présence n'est créée que tant que la table reste bornée.
const MAX_PRESENCE_ROWS = 1000;
// Plafond par appelant : un seul poste ne peut pas saturer le compteur à lui seul.
const MAX_SESSIONS_PER_CALLER = 200;

const SHOW_TITLES_TTL = 60 * 1000;
let showTitlesCache = { at: 0, titles: new Set() };

const randomToken = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

/** Titres des émissions actives : seul ce que diffuse le catalogue est accepté. */
async function activeShowTitles(base44) {
  if (showTitlesCache.at && Date.now() - showTitlesCache.at < SHOW_TITLES_TTL) {
    return showTitlesCache.titles;
  }
  const page = await base44.entities.Show.filter({ active: true }, { limit: 200 });
  const titles = new Set(
    (page?.items || []).map((show) => String(show.title || "").trim()).filter(Boolean)
  );
  showTitlesCache = { at: Date.now(), titles };
  return titles;
}

/**
 * Empreinte non réversible de l'appelant, tirée de l'adresse vue par le serveur.
 * Elle ne sert qu'à plafonner le nombre de sessions d'un même poste : aucune
 * adresse IP n'est conservée. Vide quand l'adresse est inconnue (pas de quota).
 */
async function callerFingerprint() {
  let ip = "";
  try {
    const headers = getRequest()?.headers;
    ip =
      headers?.get("cf-connecting-ip") ||
      headers?.get("x-real-ip") ||
      (headers?.get("x-forwarded-for") || "").split(",")[0].trim() ||
      "";
  } catch {
    ip = "";
  }
  if (!ip) return "";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`vr-presence:${ip}`)
  );
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Signe de vie du lecteur. Public : on écoute la radio sans compte.
 * Le serveur seul crée la session et remet son jeton ; sans ce jeton, aucune
 * présence existante ne peut être rafraîchie. La table est purgée à chaque
 * création, le quota de l'appelant borne les écritures et le plafond global
 * libère la plus ancienne place au lieu de figer la mesure.
 */
export async function pingPresence(base44, { session_id, session_token, show_title }) {
  const presences = base44.entities.ListenPresence;
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const titles = await activeShowTitles(base44);
  const showTitle = show_title && titles.has(show_title) ? show_title : "";

  if (session_id && session_token) {
    const page = await presences.filter({ session_id, session_token }, { limit: 1 });
    const existing = page?.items?.[0];
    if (existing) {
      const created = Date.parse(existing.created_date || "");
      if (!Number.isFinite(created) || now - created < MAX_SESSION_MS) {
        try {
          await presences.update(existing.id, { last_seen: nowIso, show_title: showTitle });
          return { ok: true, session_id, session_token };
        } catch (error) {
          // Fiche effacée entre la lecture et l'écriture (purge des sessions
          // abandonnées, plafond global, arrêt depuis un autre onglet) : on repart
          // sur une nouvelle session au lieu d'interrompre le signe de vie.
          if (error?.status !== 404) throw error;
        }
      } else {
        await presences.delete(existing.id).catch(() => {});
      }
    }
  }

  // Nouvelle session : les présences abandonnées libèrent la place avant tout contrôle.
  await presences
    .deleteMany({ last_seen: { $lt: new Date(now - STALE_AFTER_MS).toISOString() } })
    .catch(() => {});

  const fingerprint = await callerFingerprint();
  if (fingerprint) {
    const mine = await presences.count({ ip_hash: fingerprint }).catch(() => 0);
    if (mine >= MAX_SESSIONS_PER_CALLER) {
      return { ok: true, session_id: "", session_token: "" };
    }
  }

  const total = await presences.count({}).catch(() => 0);
  if (total >= MAX_PRESENCE_ROWS) {
    // Le plafond ne doit jamais geler le compteur : la plus ancienne présence cède sa place.
    const oldest = await presences
      .filter({}, { sort: "last_seen", limit: 1 })
      .catch(() => null);
    const stale = oldest?.items?.[0];
    if (!stale) return { ok: true, session_id: "", session_token: "" };
    await presences.delete(stale.id).catch(() => {});
  }

  const newSessionId = `vr-${randomToken()}`;
  const newToken = randomToken();
  await presences.create({
    session_id: newSessionId,
    session_token: newToken,
    last_seen: nowIso,
    show_title: showTitle,
    ip_hash: fingerprint,
  });
  return { ok: true, session_id: newSessionId, session_token: newToken };
}

/** Arrêt propre : seule la session dont on détient le jeton peut être retirée. */
export async function stopPresence(base44, { session_id, session_token }) {
  await base44.entities.ListenPresence.deleteMany({ session_id, session_token });
  return { ok: true };
}