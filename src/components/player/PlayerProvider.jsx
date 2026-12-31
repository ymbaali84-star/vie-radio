import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { base44 } from "@/api/base44Client";
import { LOGO_URL, STATION } from "@/lib/brand";
import { loadShows, loadStationConfig } from "@/lib/catalog";
import { showOnAir } from "@/lib/schedule";
import { pingListening, stopListening } from "@/lib/analytics-fns";

const PlayerContext = createContext(null);
const MAX_RETRY_DELAY = 10000;
const SESSION_KEY = "vr:listen-session";
const PRESENCE_MS = 30000;

/**
 * Live audio engine: play/pause, quality selection, automatic reconnection,
 * background playback + lock-screen / Bluetooth controls via the Media Session API.
 */
export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const wantedRef = useRef(false);
  const attemptsRef = useRef(0);
  const timerRef = useRef(null);
  const loadRef = useRef(null);
  const showsRef = useRef([]);

  const [streams, setStreams] = useState({ high: "", low: "" });
  const [quality, setQuality] = useState("high");
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(null);
  const [nowPlaying, setNowPlaying] = useState(null);
  const [station, setStation] = useState(null);

  const streamsRef = useRef(streams);
  const qualityRef = useRef(quality);
  useEffect(() => {
    streamsRef.current = streams;
  }, [streams]);
  useEffect(() => {
    qualityRef.current = quality;
  }, [quality]);

  const currentUrl = useCallback(() => {
    const s = streamsRef.current;
    const preferred = qualityRef.current === "low" ? s.low : s.high;
    return preferred || s.high || s.low || "";
  }, []);

  const load = useCallback(
    (autoplay) => {
      const audio = audioRef.current;
      if (!audio) return;
      const url = currentUrl();
      if (!url) {
        wantedRef.current = false;
        setError("unconfigured");
        setPlaying(false);
        setBuffering(false);
        return;
      }
      setError(null);
      setBuffering(true);
      const bust = `${url}${url.includes("?") ? "&" : "?"}_vr=${Date.now()}`;
      audio.src = bust;
      if (autoplay) {
        const promise = audio.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(() => setBuffering(false));
        }
      }
    },
    [currentUrl]
  );

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  // Flux, lien de don et réseaux sociaux : réglages gérés depuis l'administration.
  useEffect(() => {
    let alive = true;
    loadStationConfig()
      .then((rows) => {
        if (!alive) return;
        const config = rows?.[0] || {};
        setStation(config);
        setStreams({
          high: config.stream_url_high || "",
          low: config.stream_url_low || config.stream_url_high || "",
        });
      })
      .catch(() => {
        if (alive) setStation({});
      });
    return () => {
      alive = false;
    };
  }, []);

  // Grille des émissions : sert à rattacher chaque écoute à l'émission du moment.
  useEffect(() => {
    loadShows()
      .then((rows) => {
        showsRef.current = rows || [];
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.autoplay = false;
    audioRef.current = audio;

    const reconnect = () => {
      if (!wantedRef.current) return;
      attemptsRef.current += 1;
      const delay = Math.min(1200 * attemptsRef.current, MAX_RETRY_DELAY);
      setError("reconnecting");
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (wantedRef.current && loadRef.current) loadRef.current(true);
      }, delay);
    };

    const onPlaying = () => {
      attemptsRef.current = 0;
      setPlaying(true);
      setBuffering(false);
      setError(null);
    };
    const onPause = () => setPlaying(false);
    const onWaiting = () => setBuffering(true);
    const onStalled = () => {
      if (wantedRef.current) reconnect();
    };
    const onError = () => {
      setPlaying(false);
      setBuffering(false);
      reconnect();
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("stalled", onStalled);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onStalled);

    const onOnline = () => {
      if (wantedRef.current && audio.paused) reconnect();
    };
    window.addEventListener("online", onOnline);

    return () => {
      window.clearTimeout(timerRef.current);
      window.removeEventListener("online", onOnline);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("stalled", onStalled);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onStalled);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  // Une écoute = un appui sur « Écouter » : c'est ce que mesure le tableau de bord.
  const trackListen = useCallback(() => {
    if (!showsRef.current.length) return;
    const live = showOnAir(showsRef.current);
    base44.entities.ListenEvent.create({
      show_id: live?.id || "",
      show_title: live?.title || "Hors émission",
    }).catch(() => {});
  }, []);

  // Présence d'écoute : un signe de vie toutes les 30 s pendant la lecture, retiré à l'arrêt.
  // C'est ce qui permet d'estimer les auditeurs réellement à l'écoute (et non les démarrages).
  useEffect(() => {
    if (!playing) return undefined;

    // La session est ouverte par le serveur : il renvoie l'identifiant et son jeton,
    // seul moyen de rafraîchir ensuite cette présence.
    let session = { id: "", token: "" };
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) || "null");
      if (saved?.id && saved?.token) session = { id: saved.id, token: saved.token };
    } catch {
      session = { id: "", token: "" };
    }

    const remember = (next) => {
      session = next;
      try {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } catch {
        /* stockage indisponible : la session reste en mémoire */
      }
    };

    const beat = async () => {
      const live = showOnAir(showsRef.current);
      try {
        const result = await pingListening({
          data: {
            session_id: session.id || undefined,
            session_token: session.token || undefined,
            show_title: live?.title || "",
          },
        });
        if (
          result?.session_id &&
          result.session_token &&
          (result.session_id !== session.id || result.session_token !== session.token)
        ) {
          remember({ id: result.session_id, token: result.session_token });
        }
      } catch {
        /* réseau indisponible : le prochain signe de vie réessaiera */
      }
    };

    beat();
    const id = window.setInterval(beat, PRESENCE_MS);

    return () => {
      window.clearInterval(id);
      if (session.id && session.token) {
        stopListening({ data: { session_id: session.id, session_token: session.token } }).catch(
          () => {}
        );
      }
    };
  }, [playing]);

  const start = useCallback(() => {
    wantedRef.current = true;
    attemptsRef.current = 0;
    load(true);
    trackListen();
    window.dispatchEvent(new Event("vr:radio-start"));
  }, [load, trackListen]);

  const stop = useCallback(() => {
    wantedRef.current = false;
    window.clearTimeout(timerRef.current);
    setError(null);
    setBuffering(false);
    setPlaying(false);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
    }
  }, []);

  const toggle = useCallback(() => {
    if (wantedRef.current) stop();
    else start();
  }, [start, stop]);

  const changeQuality = useCallback(
    (mode) => {
      if (mode === qualityRef.current) return;
      setQuality(mode);
      qualityRef.current = mode;
      if (wantedRef.current) load(true);
    },
    [load]
  );

  // Lock screen, notification shade, Bluetooth and car controls.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: nowPlaying?.title || `${STATION.name} — ${STATION.frequency}`,
        artist: nowPlaying?.host ? `Avec ${nowPlaying.host}` : STATION.slogan,
        album: `${STATION.name} ${STATION.frequency}`,
        artwork: [
          { src: LOGO_URL, sizes: "800x676", type: "image/jpeg" },
        ],
      });
      navigator.mediaSession.setActionHandler("play", start);
      navigator.mediaSession.setActionHandler("pause", stop);
      navigator.mediaSession.setActionHandler("stop", stop);
      navigator.mediaSession.playbackState = playing ? "playing" : "paused";
    } catch {
      /* Media Session unsupported */
    }
  }, [nowPlaying, playing, start, stop]);

  const value = useMemo(
    () => ({
      playing,
      buffering,
      error,
      quality,
      setQuality: changeQuality,
      toggle,
      start,
      stop,
      streams,
      setStreams,
      nowPlaying,
      setNowPlaying,
      station,
      refreshStation: () => {
        loadStationConfig(true).then((rows) => {
          const config = rows?.[0] || {};
          setStation(config);
          setStreams({
            high: config.stream_url_high || "",
            low: config.stream_url_low || config.stream_url_high || "",
          });
        });
      },
      configured: Boolean(streams.high || streams.low),
    }),
    [
      playing,
      buffering,
      error,
      quality,
      changeQuality,
      toggle,
      start,
      stop,
      streams,
      nowPlaying,
      station,
    ]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}