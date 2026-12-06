import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, List, Mic, Play, Pause } from "lucide-react";
import { loadReplays, loadShows } from "@/lib/catalog";
import PullToRefresh from "@/components/PullToRefresh";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { DAY_LABELS, showOnAir, showsForDay, todayKey } from "@/lib/schedule";
import useShowAlerts from "@/hooks/useShowAlerts";
import ShowAlertButton from "@/components/shows/ShowAlertButton";
import ShowSearch from "@/components/shows/ShowSearch";
import WeekCalendar from "@/components/shows/WeekCalendar";

const VIEWS = [
  { key: "semaine", label: "Semaine", Icon: CalendarDays },
  { key: "jour", label: "Jour", Icon: List },
];

export const Route = createFileRoute("/_site/programmes")({
  head: () => ({
    meta: [
    { title: "Grille des programmes — VIE RADIO 97.1 FM" },
    {
      name: "description",
      content:
      "Découvrez la grille des programmes de VIE RADIO 97.1 FM : Devance l'Aurore, Glory Morning, Immersion, Eléo-Actions, IMPACT, Chaînes Brisées, Bloom Talents et bien plus."
    }]

  }),
  component: ProgrammesPage
});

function ProgrammesPage() {
  const [shows, setShows] = useState([]);
  const [replays, setReplays] = useState([]);
  const [day, setDay] = useState(todayKey());
  const [view, setView] = useState("semaine");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState(null);
  const [audio, setAudio] = useState(null);
  const alerts = useShowAlerts();

  // La grille d'abord, les replays juste après : les deux requêtes ne partent pas ensemble.
  const load = useCallback((force) => {
    const showsPromise = loadShows(force).then((rows) => setShows(rows || []));
    const replaysPromise = () => loadReplays(force).then((rows) => setReplays(rows || []));
    if (force) return Promise.all([showsPromise, replaysPromise()]);
    setTimeout(replaysPromise, 800);
    return showsPromise;
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  useEffect(() => () => audio?.pause(), [audio]);

  const onAir = useMemo(() => showOnAir(shows), [shows]);
  const searching = query.trim().length > 0;
  const weekView = !searching && view === "semaine";

  // Sans recherche : la grille du jour choisi. Avec recherche : toutes les émissions qui correspondent.
  const list = useMemo(() => {
    if (!searching) return showsForDay(shows, day);
    const needle = query.trim().toLowerCase();
    return shows.filter((show) =>
      `${show.title || ""} ${show.host || ""} ${show.description || ""}`
        .toLowerCase()
        .includes(needle)
    );
  }, [shows, day, query, searching]);

  const pickSuggestion = (show) => {
    setQuery(show.title);
    if (show.days?.[0]) setDay(show.days[0]);
  };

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
    <PullToRefresh onRefresh={() => load(true)} className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Grille
        </p>
        <h1 className="mt-1 font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-2xl">Nos programmes</h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Toutes les émissions de VIE RADIO, heure d'Abidjan. La radio reste en direct 24h/24.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Touchez la cloche d'une émission pour être alerté sur votre téléphone dès qu'elle
          commence.
        </p>
      </header>

      <ShowSearch shows={shows} value={query} onChange={setQuery} onSelect={pickSuggestion} />

      {!searching &&
      <div className="flex w-fit gap-1 rounded-full border border-border bg-card p-1">
          {VIEWS.map(({ key, label, Icon }) =>
        <button
          key={key}
          type="button"
          onClick={() => setView(key)}
          aria-pressed={view === key}
          className={cn(
            "flex h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.1em] transition-colors",
            view === key ?
            "bg-foreground text-background" :
            "text-muted-foreground hover:text-foreground"
          )}>
          
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        )}
        </div>
      }

      {onAir && !searching &&
      <div className="rounded-2xl border border-brand-red/25 bg-brand-red/5 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-pink">
            En ce moment
          </p>
          <p className="mt-1 font-display text-lg font-semibold">{onAir.title}</p>
          <p className="text-sm text-muted-foreground">
            {onAir.host} · {onAir.start_time} — {onAir.end_time}
          </p>
        </div>
      }

      {!searching && !weekView &&
      <div className="vr-scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {DAY_LABELS.map(({ key, label }) =>
        <button
          key={key}
          type="button"
          onClick={() => setDay(key)}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
            day === key ?
            "border-transparent vr-grad text-brand-ink" :
            "border-border bg-card text-muted-foreground hover:text-foreground"
          )}>
          
            {label}
          </button>
        )}
      </div>
      }

      {weekView &&
      (loading ?
      <div className="h-40 animate-pulse rounded-2xl bg-muted" /> :
      <WeekCalendar shows={shows} />)}

      {!weekView && (loading ?
      <div className="h-40 animate-pulse rounded-2xl bg-muted" /> :
      list.length === 0 ?
      <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
          {searching
            ? "Aucune émission ne correspond à votre recherche."
            : "Aucune émission programmée ce jour. Le direct continue."}
        </p> :

      <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((show) =>
        <li
          key={show.id}
          className="rounded-2xl border border-border bg-card p-4 vr-hover">
          <div className="flex gap-4">
            <Link
              to="/programmes/$showId"
              params={{ showId: show.id }}
              className="flex min-w-0 flex-1 gap-4">
              {show.image_url ?
              <span className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image src={show.image_url} alt={show.title} className="h-20 w-20" fittingType="fill" />
                </span> :
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-muted">
                  <Mic className="h-6 w-6 text-brand-forest" />
                </span>
              }
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold leading-snug [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{show.title}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {show.start_time} — {show.end_time}
                </p>
                {show.host && <p className="mt-1 truncate text-sm text-foreground/70">{show.host}</p>}
                {show.description &&
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{show.description}</p>
                }
              </div>
            </Link>
            <ShowAlertButton
              label={show.title}
              active={alerts.isFollowing(show.id)}
              busy={alerts.busyId === show.id}
              onClick={() => alerts.toggle(show)} />
          </div>
        </li>
        )}
        </ul>
      )}

      {replays.length > 0 &&
      <section>
          <h2 className="font-display text-xl font-semibold">Replays</h2>
          <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {replays.
          filter((r) => r.active !== false).
          map((replay) =>
          <li key={replay.id} className="flex items-center gap-4 px-4 py-3">
                  <button
              type="button"
              onClick={() => toggleReplay(replay)}
              aria-label={playingId === replay.id ? "Mettre en pause" : "Écouter le replay"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full vr-grad text-brand-ink transition-transform hover:scale-105">
              
                    {playingId === replay.id ?
              <Pause className="h-4 w-4" fill="currentColor" /> :

              <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
              }
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{replay.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[replay.host, replay.published_date].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </li>
          )}
          </ul>
        </section>
      }
    </PullToRefresh>);

}