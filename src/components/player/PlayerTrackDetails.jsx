import { Clock, Disc3 } from "lucide-react";

/** Heure de démarrage du morceau, telle qu'annoncée par le flux. */
function formatStartedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

/**
 * Détails du morceau en cours, limités à ce que le flux fournit réellement :
 * l'album et l'heure de démarrage ne s'affichent que lorsqu'ils existent.
 */
export default function PlayerTrackDetails({ track }) {
  if (!track) return null;

  const album = String(track.album || "").trim();
  const startedAt = formatStartedAt(track.startedAt);

  if (!album && !startedAt) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
      {album && (
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-foreground/70">
          <Disc3 className="h-3.5 w-3.5 shrink-0 text-brand-pink" aria-hidden="true" />
          <span className="truncate">{album}</span>
        </span>
      )}
      {startedAt && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-foreground/70">
          <Clock className="h-3.5 w-3.5 shrink-0 text-brand-pink" aria-hidden="true" />
          Depuis {startedAt}
        </span>
      )}
    </div>
  );
}