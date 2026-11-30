import { Link } from "@tanstack/react-router";
import { CalendarDays, Clock, Mic, Radio } from "lucide-react";
import { Image } from "@/components/ui/image";
import ShowAlertButton from "@/components/shows/ShowAlertButton";
import { DAY_LABELS, nextBroadcast, showOnAir } from "@/lib/schedule";

/** Une émission favorite : horaire, prochain passage et retrait de l'alerte. */
export default function FavoriteShowCard({ show, busy, onRemove }) {
  const live = Boolean(showOnAir([show]));
  const next = nextBroadcast(show);
  const days = (show.days || [])
    .map((key) => DAY_LABELS.find((day) => day.key === key)?.label.slice(0, 3))
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="flex gap-4 rounded-2xl border border-border bg-card p-4">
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

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {live ? (
            <Link
              to="/lecteur"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-red/15 px-3 text-xs font-semibold text-brand-pink"
            >
              <Radio className="h-3.5 w-3.5" /> En direct — écouter
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" />
              {next ? `${next.dayLabel} à ${next.time}` : "Horaire à venir"}
            </span>
          )}
          {days && <span className="text-xs text-muted-foreground">{days}</span>}
        </div>
      </div>

      <ShowAlertButton label={show.title} active busy={busy} onClick={onRemove} />
    </li>
  );
}