/**
 * Titre diffusé + pochette, lus côté serveur.
 *
 * 1. Le flux (Icecast / Shoutcast / RadioKing) expose le titre en cours dans ses
 *    métadonnées ICY : on lit juste l'en-tête du flux, puis on coupe la connexion.
 * 2. La pochette est cherchée dans le catalogue iTunes à partir de « Artiste - Titre ».
 *
 * Aucune de ces étapes n'est bloquante : en cas d'échec on renvoie null et le
 * lecteur affiche son image par défaut.
 */

const ICY_TIMEOUT_MS = 7000;
const ARTWORK_TTL_MS = 60 * 60 * 1000;

const artworkCache = new Map();

function concat(left, right) {
  const merged = new Uint8Array(left.length + right.length);
  merged.set(left, 0);
  merged.set(right, left.length);
  return merged;
}

/** Lit `StreamTitle='...'` dans les métadonnées ICY du flux. */
export async function readStreamTitle(streamUrl) {
  if (!streamUrl) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ICY_TIMEOUT_MS);

  try {
    const response = await fetch(streamUrl, {
      headers: { "Icy-MetaData": "1", Accept: "audio/mpeg, audio/aac, */*" },
      signal: controller.signal,
    });
    if (!response.ok || !response.body) return null;

    const metaint = Number(response.headers.get("icy-metaint") || 0);
    if (!metaint || !Number.isFinite(metaint)) return null;

    const reader = response.body.getReader();
    let buffer = new Uint8Array(0);
    const fill = async (size) => {
      while (buffer.length < size) {
        const { done, value } = await reader.read();
        if (done) return false;
        if (value) buffer = concat(buffer, value);
      }
      return true;
    };

    // Audio (metaint octets) puis 1 octet de longueur, puis le bloc de métadonnées.
    if (!(await fill(metaint + 1))) return null;
    const blockLength = buffer[metaint] * 16;
    if (blockLength > 0 && !(await fill(metaint + 1 + blockLength))) return null;

    reader.cancel().catch(() => {});

    if (blockLength === 0) return "";
    const raw = new TextDecoder("utf-8")
      .decode(buffer.slice(metaint + 1, metaint + 1 + blockLength))
      .split("\u0000")
      .join("")
      .trim();
    const match = raw.match(/StreamTitle='(.*?)';/s);
    return (match ? match[1] : raw).trim();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Sépare « Artiste - Titre » en deux champs. */
export function splitTitle(label) {
  if (!label) return { artist: "", title: "" };
  const parts = label.split(/\s+[-–—]\s+/);
  if (parts.length < 2) return { artist: "", title: label };
  return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() };
}

/** Pochette de l'album via le catalogue iTunes (aucune clé requise). */
export async function findArtwork(artist, title) {
  const term = `${artist} ${title}`.trim();
  if (term.length < 2) return null;

  const cached = artworkCache.get(term);
  if (cached && Date.now() - cached.at < ARTWORK_TTL_MS) return cached.value;

  let artwork = null;
  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=1&country=FR`,
      { headers: { Accept: "application/json" } }
    );
    if (response.ok) {
      const data = await response.json();
      const hit = data?.results?.[0];
      // On ne garde la pochette que si le résultat parle bien du même artiste
      // ou du même titre : mieux vaut l'image par défaut qu'une mauvaise jaquette.
      const found = normalize(`${hit?.artistName || ""} ${hit?.trackName || ""}`);
      const primaryArtist = normalize(artist.split(",")[0]);
      const sameArtist = primaryArtist.length > 1 && found.includes(primaryArtist);
      const sameTitle = normalize(title).length > 1 && found.includes(normalize(title));
      if (hit?.artworkUrl100 && (sameArtist || sameTitle)) {
        artwork = hit.artworkUrl100.replace("100x100bb", "600x600bb");
      }
    }
  } catch {
    artwork = null;
  }

  artworkCache.set(term, { at: Date.now(), value: artwork });
  return artwork;
}

function normalize(value) {
  return (value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Titre en cours de diffusion + pochette associée. */
export async function resolveNowPlaying(streamUrl) {
  const label = await readStreamTitle(streamUrl);
  const { artist, title } = splitTitle(label);
  const artwork = label ? await findArtwork(artist, title) : null;
  return { label: label || "", artist, title, artwork };
}