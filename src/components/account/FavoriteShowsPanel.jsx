import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { base44 } from "@/api/base44Client";
import FavoriteShowItem from "@/components/account/FavoriteShowItem";
import useShowAlerts from "@/hooks/useShowAlerts";
import { replaysForShow } from "@/lib/replays";

/** Section « Mes favoris » du compte : émissions suivies, replays et alertes. */
export default function FavoriteShowsPanel() {
  const alerts = useShowAlerts();
  const [shows, setShows] = useState(null);
  const [replays, setReplays] = useState([]);
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    let alive = true;
    Promise.all([base44.entities.Show.list(), base44.entities.Replay.list()])
      .then(([showRows, replayRows]) => {
        if (!alive) return;
        setShows(showRows || []);
        setReplays(replayRows || []);
      })
      .catch(() => {
        if (alive) setShows([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => () => audioRef.current?.pause(), []);

  const toggleReplay = (replay) => {
    if (playingId === replay.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(replay.audio_url);
    audio.play().catch(() => setPlayingId(null));
    audio.onended = () => setPlayingId(null);
    audioRef.current = audio;
    setPlayingId(replay.id);
  };

  const favourites = (alerts.alerts || [])
    .map((alert) => (shows || []).find((show) => show.id === alert.show_id))
    .filter(Boolean);

  const loading = alerts.loading || shows === null;

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-red/15 text-brand-pink">
          <BellRing className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">Mes favoris</h2>
          <p className="text-sm text-muted-foreground">
            Vos émissions suivies, leurs replays et leurs alertes.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-4 h-24 animate-pulse rounded-2xl bg-muted" />
      ) : favourites.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune émission favorite pour l'instant.
          </p>
          <Link
            to="/programmes"
            className="mt-3 inline-flex min-h-11 items-center rounded-full vr-grad px-5 text-sm font-semibold text-brand-ink"
          >
            Choisir dans la grille
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {favourites.map((show) => (
            <FavoriteShowItem
              key={show.id}
              show={show}
              replays={replaysForShow(replays, show)}
              playingId={playingId}
              onToggleReplay={toggleReplay}
              alertBusy={alerts.busyId === show.id}
              onToggleAlert={() => alerts.toggle(show)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}