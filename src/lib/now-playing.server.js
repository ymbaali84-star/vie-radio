/**
 * Titre diffusé + pochette, lus côté serveur.
 *
 * 1. RadioKing : l'API widget de la station donne le morceau en cours
 *    (artiste, titre, album, pochette). C'est la source principale.
 * 2. À défaut, les métadonnées ICY du flux (StreamTitle).
 * 3. Pochette : celle de RadioKing, sinon iTunes (morceau identique),
 *    sinon la photo de l'artiste. Jamais d'image au hasard.
 *
 * Aucune de ces étapes n'est bloquante : en cas d'échec on renvoie null et le
 * lecteur affiche son image par défaut.
 */

const ICY_TIMEOUT_MS = 7000;
const LOOKUP_TIMEOUT_MS = 6000;
const ARTWORK_TTL_MS = 60 * 60 * 1000;
const RADIOKING_TTL_MS = 12000;

const artworkCache = new Map();
const artistCache = new Map();
let radiokingCache = { at: 0, key: "", value: null };

function concat(left, right) {
  const merged = new Uint8Array(left.length + right.length);
  merged.set(left, 0);
  merged.set(right, left.length);
  return merged;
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

/** Premier nom d'artiste d'une liste (« A feat. B », « A & B », « A, B »). */
function primaryArtist(artist) {
  return String(artist || "").split(/\s*(?:,|&|feat\.?|ft\.?|avec)\s*/i)[0].trim();
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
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

/**
 * Morceau identique dans le catalogue iTunes : pochette + album.
 * On n'accepte un résultat que si le titre ET l'artiste correspondent.
 */
async function lookupItunes(artist, title) {
  if (!title) return null;
  const term = `${artist} ${title}`.trim();
  const data = await fetchJson(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=10&country=FR`
  );
  const hits = Array.isArray(data?.results) ? data.results : [];
  const nTitle = normalize(title);
  const nArtist = normalize(primaryArtist(artist));

  for (const hit of hits) {
    const hTitle = normalize(hit.trackName);
    const hArtist = normalize(hit.artistName);
    const titleMatch =
      nTitle.length > 1 &&
      hTitle.length > 1 &&
      (hTitle === nTitle || hTitle.includes(nTitle) || nTitle.includes(hTitle));
    const artistMatch =
      !nArtist || (hArtist && (hArtist.includes(nArtist) || nArtist.includes(hArtist)));
    if (hit.artworkUrl100 && titleMatch && artistMatch) {
      return {
        artwork: hit.artworkUrl100.replace("100x100bb", "600x600bb"),
        album: hit.collectionName || "",
      };
    }
  }
  return null;
}

/** Dernier recours : la photo de l'artiste (Deezer, nom exact). */
async function lookupArtistPhoto(artist) {
  const name = primaryArtist(artist);
  if (name.length < 2) return null;
  const key = normalize(name);
  const cached = artistCache.get(key);
  if (cached && Date.now() - cached.at < ARTWORK_TTL_MS) return cached.value;

  const data = await fetchJson(
    `https://api.deezer.com/search/artist?q=${encodeURIComponent(name)}&limit=5`
  );
  const hits = Array.isArray(data?.data) ? data.data : [];
  const hit = hits.find((item) => normalize(item.name) === key);
  const value = hit?.picture_xl || hit?.picture_big || null;
  artistCache.set(key, { at: Date.now(), value });
  return value;
}

/** Pochette du morceau : iTunes d'abord, photo de l'artiste ensuite. */
async function resolveArtwork(artist, title, album) {
  const key = `${normalize(artist)}|${normalize(title)}`;
  const cached = artworkCache.get(key);
  if (cached && Date.now() - cached.at < ARTWORK_TTL_MS) return cached.value;

  let value = null;
  const itunes = await lookupItunes(artist, title);
  if (itunes) value = { artwork: itunes.artwork, album: album || itunes.album, source: "itunes" };

  if (!value) {
    const photo = await lookupArtistPhoto(artist);
    if (photo) value = { artwork: photo, album: album || "", source: "artist" };
  }

  value = value || { artwork: null, album: album || "", source: null };
  artworkCache.set(key, { at: Date.now(), value });
  return value;
}

/** Identifiant public RadioKing déduit du flux (play.radioking.io/<slug>/<id>). */
function radiokingSlug(streamUrl) {
  const match = String(streamUrl || "").match(/play\.radioking\.io\/([a-z0-9_-]+)/i);
  return match ? match[1] : null;
}

/** Morceau programmé côté RadioKing : titre, artiste, album et pochette. */
async function readRadioKingTrack(streamUrl) {
  const slug = radiokingSlug(streamUrl);
  if (!slug) return null;
  if (radiokingCache.key === slug && Date.now() - radiokingCache.at < RADIOKING_TTL_MS) {
    return radiokingCache.value;
  }

  const data = await fetchJson(`https://api.radioking.io/widget/radio/${slug}/track/current`);
  const title = String(data?.title || "").trim();
  const artist = String(data?.artist || "").trim();

  const track = title || artist
    ? {
        artist,
        title,
        album: String(data?.album || "").trim(),
        cover: data?.cover || null,
        coverIsDefault: Boolean(data?.default_cover),
        startedAt: data?.started_at || null,
      }
    : null;

  radiokingCache = { at: Date.now(), key: slug, value: track };
  return track;
}

/** Titre en cours de diffusion + pochette associée. */
export async function resolveNowPlaying(streamUrl) {
  const radioking = await readRadioKingTrack(streamUrl);

  let artist = radioking?.artist || "";
  let title = radioking?.title || "";
  const album = radioking?.album || "";

  if (!artist && !title) {
    const fromStream = splitTitle(await readStreamTitle(streamUrl));
    artist = fromStream.artist;
    title = fromStream.title;
  }

  const label = [artist, title].filter(Boolean).join(" - ");

  // Créneaux « playlist » : la station diffuse un bloc, pas un morceau identifié.
  // On garde le visuel de la station, mais on n'annonce ni titre ni artiste.
  if (/playlist/i.test(`${artist} ${title}`)) {
    return {
      label: "",
      artist: "",
      title: "",
      album: "",
      artwork: radioking?.cover || null,
      artworkSource: radioking?.cover ? "station" : null,
      isPlaylist: true,
      startedAt: radioking?.startedAt || null,
    };
  }

  // Pochette officielle RadioKing si elle existe.
  if (radioking?.cover && !radioking.coverIsDefault) {
    return {
      label,
      artist,
      title,
      album,
      artwork: radioking.cover,
      artworkSource: "radioking",
      isPlaylist: false,
      startedAt: radioking.startedAt || null,
    };
  }

  // Sinon iTunes, puis photo de l'artiste, puis visuel de la station.
  const resolved = await resolveArtwork(artist, title, album);
  return {
    label,
    artist,
    title,
    album: album || resolved.album || "",
    artwork: resolved.artwork || radioking?.cover || null,
    artworkSource: resolved.source || (radioking?.cover ? "station" : null),
    isPlaylist: false,
    startedAt: radioking?.startedAt || null,
  };
}