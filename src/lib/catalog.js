import { base44 } from "@/api/base44Client";

/**
 * Lecture partagée des contenus publics (émissions, replays, réglages, bannières…).
 * Plusieurs écrans demandent les mêmes listes : ce cache évite de relancer un appel
 * à chaque montage d'écran et fusionne les demandes simultanées en une seule.
 */
const TTL = 4 * 60 * 1000;
const cache = new Map();
const inflight = new Map();

function cached(key, loader, force = false) {
  const hit = cache.get(key);
  if (!force && hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.data);
  const running = inflight.get(key);
  if (running) return running;

  const request = loader()
    .then((data) => {
      cache.set(key, { at: Date.now(), data });
      return data;
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, request);
  return request;
}

export const loadShows = (force) => cached("shows", () => base44.entities.Show.list(), force);

export const loadStationConfig = (force) =>
  cached("station", () => base44.entities.StationConfig.list(), force);

export const loadSponsors = (force) =>
  cached("sponsors", () => base44.entities.SponsorBanner.list(), force);

export const loadAnnonces = (force) =>
  cached("annonces", () => base44.entities.Annonce.filter({ active: true }), force);

export const loadReplays = (force) => cached("replays", () => base44.entities.Replay.list(), force);

export const loadMusiques = (force) =>
  cached(
    "musiques",
    () => base44.entities.Musique.filter({ active: true }, { sort: "sort_order", limit: 40 }),
    force
  );