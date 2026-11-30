import { Pause, Play } from "lucide-react";
import ShowAlertButton from "@/components/shows/ShowAlertButton";
import { nextBroadcast, showOnAir } from "@/lib/schedule";

/** Une émission favorite dans le compte : alerte, prochain passage et replays. */
export default function FavoriteShowItem({ show, replays, playingId, onToggleReplay, alertBusy, onToggleAlert }) {
  const live = Boolean(showOnAir([show]));
  const next = live ? null : nextBroadcast(show);

  return (
    <li className="rounded-2xl border border-border bg-background/60 p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold leading-snug">{show.title}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {[show.host, `${show.start_time} — ${show.end_time}`].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-1 text-xs font-medium text-brand-pink">
            {live
              ? "En direct maintenant"
              : next
                ? `Prochain passage : ${next.dayLabel} à ${next.time}`
                : "Horaire à venir"}
          </p>
        </div>
        <ShowAlertButton
          label={show.title}
          active
          busy={alertBusy}
          onClick={onToggleAlert}
        />
      </div>

      {replays.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t border-border pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Replays
          </p>
          {replays.map((replay) => (
            <button
              key={replay.id}
              type="button"
              onClick={() => onToggleReplay(replay)}
              className="flex min-h-11 w-full items-center gap-2.5 rounded-xl bg-muted px-3 text-left"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full vr-grad text-brand-ink">
                {playingId === replay.id ? (
                  <Pause className="h-3 w-3" fill="currentColor" />
                ) : (
                  <Play className="ml-0.5 h-3 w-3" fill="currentColor" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{replay.title}</span>
              {replay.published_date && (
                <span className="shrink-0 text-xs text-muted-foreground">
                  {replay.published_date}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}