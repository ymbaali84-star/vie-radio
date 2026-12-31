import { base44 } from "@/api/base44Client";
import { readAllPages } from "@/lib/paged-list";

/**
 * Lecture partagée des contenus publics (émissions, replays, réglages, bannières…).
 * Plusieurs écrans demandent les mêmes listes : ce cache évite de relancer un appel
 * à chaque montage d'écran et fusionne les demandes simultanées en une seule.
 *
 * - Les données restent fraîches pendant TTL.
 * - Passé ce délai, le contenu connu est servi immédiatement et rafraîchi en arrière-plan
 *   (stale-while-revalidate) : l'écran ne bloque jamais et l'API n'est pas martelée.
 * - Le cache est recopié dans sessionStorage : un rechargement de page dans l'intervalle
 *   ne relance aucune requête.
 */
const TTL = 10 * 60 * 1000;
const MIN_REFRESH = 30 * 1000;
const STORE_PREFIX = "vr:catalog:v1:";
const cache = new Map();
const inflight = new Map();

function storedRead(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.at !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function storedWrite(key, entry) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORE_PREFIX + key, JSON.stringify(entry));
  } catch {
    /* stockage plein ou indisponible : le cache mémoire suffit */
  }
}

function fetchAndStore(key, loader) {
  const running = inflight.get(key);
  if (running) return running;

  const request = loader()
    .then((data) => {
      const entry = { at: Date.now(), data };
      cache.set(key, entry);
      storedWrite(key, entry);
      return data;
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, request);
  return request;
}

function cached(key, loader, force = false) {
  const hit = cache.get(key) || storedRead(key);
  if (hit) cache.set(key, hit);

  if (!hit) return fetchAndStore(key, loader);

  const fresh = Date.now() - hit.at < TTL;

  if (!force) {
    if (fresh) return Promise.resolve(hit.data);
    // Périmé : on sert le contenu connu tout de suite, la mise à jour arrive en fond.
    fetchAndStore(key, loader).catch(() => {});
    return Promise.resolve(hit.data);
  }

  // Rafraîchissement explicite (tirer pour rafraîchir) : un seul appel toutes les 30 s.
  if (Date.now() - hit.at < MIN_REFRESH) return Promise.resolve(hit.data);
  return fetchAndStore(key, loader);
}

export const loadShows = (force) =>
  cached("shows", () => readAllPages((options) => base44.entities.Show.list(options)), force);

export const loadStationConfig = (force) =>
  cached("station", () => base44.entities.StationConfig.list(), force);

export const loadSponsors = (force) =>
  cached(
    "sponsors",
    () => readAllPages((options) => base44.entities.SponsorBanner.list(options)),
    force
  );

/**
 * Relit les bannières en ignorant le cache : une bannière ajoutée dans
 * l'administration doit remplacer celle de l'accueil tout de suite.
 */
export const refreshSponsors = () =>
  fetchAndStore("sponsors", () =>
    readAllPages((options) => base44.entities.SponsorBanner.list(options))
  );

/**
 * Une annonce peut avoir une durée d'affichage (en jours) comptée depuis sa mise
 * en ligne ; sans durée (0), elle reste affichée tant qu'elle est active.
 */
export function annonceEnCours(annonce, now = Date.now()) {
  const jours = Number(annonce?.duration_days || 0);
  if (!jours || jours <= 0) return true;
  const debut = new Date(annonce.created_date || annonce.updated_date || now).getTime();
  if (Number.isNaN(debut)) return true;
  return now < debut + jours * 24 * 60 * 60 * 1000;
}

export const loadAnnonces = (force) =>
  cached(
    "annonces",
    () =>
      base44.entities
        .Annonce.filter({ active: true })
        .then((rows) => (Array.isArray(rows) ? rows : rows?.items || []))
        .then((rows) => rows.filter((annonce) => annonceEnCours(annonce))),
    force
  );

export const loadReplays = (force) =>
  cached("replays", () => readAllPages((options) => base44.entities.Replay.list(options)), force);

export const loadMusiques = (force) =>
  cached(
    "musiques",
    () => base44.entities.Musique.filter({ active: true }, { sort: "sort_order", limit: 40 }),
    force
  );