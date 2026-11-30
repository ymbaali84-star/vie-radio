import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, Mic, Play, Pause } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PullToRefresh from "@/components/PullToRefresh";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { DAY_LABELS, showOnAir, showsForDay, todayKey } from "@/lib/schedule";
import useShowAlerts from "@/hooks/useShowAlerts";
import ShowAlertButton from "@/components/shows/ShowAlertButton";

export const Route = createFileRoute("/_site/programmes")({
  head: () => ({
    meta: [
      { title: "Grille des programmes — VIE RADIO 97.1 FM" },
      {
        name: "description",
        content:
          "Découvrez la grille des programmes de VIE RADIO 97.1 FM : Pause Midi, Impact 18/20, Les Matins du Bafing, Chaînes Brisées et bien plus.",
      },
    ],
  }),
  component: ProgrammesPage,
});

function ProgrammesPage() {
  const [shows, setShows] = useState([]);
  const [replays, setReplays] = useState([]);
  const [day, setDay] = useState(todayKey());
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState(null);
  const [audio, setAudio] = useState(null);
  const alerts = useShowAlerts();

  const load = useCallback(
    () =>
      Promise.all([base44.entities.Show.list(), base44.entities.Replay.list()]).then(
        ([showRows, replayRows]) => {
          setShows(showRows || []);
          setReplays(replayRows || []);
        }
      ),
    []
  );

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  useEffect(() => () => audio?.pause(), [audio]);

  const onAir = useMemo(() => showOnAir(shows), [shows]);
  const list = useMemo(() => showsForDay(shows, day), [shows, day]);

  const toggleReplay = (replay) => {
    if (playingId === replay.id) {
      audio?.pause();
      setPlayingId(null);
      return;
    }
    audio?.pause();
    const next = new Audio(replay.audio_url);
    next.play().catch(() => setPlayingId(null));
    next.onended = () => setPlayingId(null);
    setAudio(next);
    setPlayingId(replay.id);
  };

  return (
    <PullToRefresh onRefresh={load} className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Grille
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Nos programmes</h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Toutes les émissions de VIE RADIO, heure d'Abidjan. La radio reste en direct 24h/24.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Touchez la cloche d'une émission pour être alerté sur votre téléphone dès qu'elle
          commence.
        </p>
      </header>

      {onAir && (
        <div className="rounded-2xl border border-brand-red/25 bg-brand-red/5 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-pink">
            En ce moment
          </p>
          <p className="mt-1 font-display text-lg font-semibold">{onAir.title}</p>
          <p className="text-sm text-muted-foreground">
            {onAir.host} · {onAir.start_time} — {onAir.end_time}
          </p>
        </div>
      )}

      <div className="vr-scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {DAY_LABELS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setDay(key)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
              day === key
                ? "border-transparent vr-grad text-brand-ink"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : list.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
          Aucune émission programmée ce jour. Le direct continue.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((show) => (
            <li
              key={show.id}
              className="flex gap-4 rounded-2xl border border-border bg-card p-4 vr-hover"
            >
              {show.image_url ? (
                <span className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image src={show.image_url} alt={show.title} className="h-20 w-20" fittingType="fill" />
                </span>
              ) : (
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-muted">
                  <Mic className="h-6 w-6 text-brand-forest" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold leading-snug">{show.title}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {show.start_time} — {show.end_time}
                </p>
                {show.host && <p className="mt-1 truncate text-sm text-foreground/70">{show.host}</p>}
                {show.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{show.description}</p>
                )}
              </div>
              <ShowAlertButton
                label={show.title}
                active={alerts.isFollowing(show.id)}
                busy={alerts.busyId === show.id}
                onClick={() => alerts.toggle(show)}
              />
            </li>
          ))}
        </ul>
      )}

      {replays.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-semibold">Replays</h2>
          <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {replays
              .filter((r) => r.active !== false)
              .map((replay) => (
                <li key={replay.id} className="flex items-center gap-4 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleReplay(replay)}
                    aria-label={playingId === replay.id ? "Mettre en pause" : "Écouter le replay"}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full vr-grad text-brand-ink transition-transform hover:scale-105"
                  >
                    {playingId === replay.id ? (
                      <Pause className="h-4 w-4" fill="currentColor" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{replay.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[replay.host, replay.published_date].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      )}
    </PullToRefresh>
  );
}