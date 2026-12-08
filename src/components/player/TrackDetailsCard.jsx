import { Clock, Disc3, Music2, User } from "lucide-react";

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

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-2.5 first:pt-0 last:border-0 last:pb-0">
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-brand-pink" aria-hidden="true" />
        {label}
      </span>
      <span className="min-w-0 truncate text-right text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

/**
 * Détails du morceau en cours sur la page Lecteur : uniquement les informations
 * réellement fournies par le flux, avec un message clair quand il n'y en a pas.
 */
export default function TrackDetailsCard({ track }) {
  const title = String(track?.title || "").trim();
  const artist = String(track?.artist || "").trim();
  const album = String(track?.album || "").trim();
  const startedAt = formatStartedAt(track?.startedAt);
  const hasSong = Boolean(title || artist);

  return (
    <section
      className="mt-6 rounded-2xl border border-border bg-card p-4 text-left vr-rise"
      aria-label="Détails du titre en cours"
    >
      <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
        <Disc3 className="h-4 w-4 text-brand-pink" aria-hidden="true" />
        Titre en cours
      </h2>

      {hasSong ? (
        <div className="mt-3">
          {title && <DetailRow icon={Music2} label="Titre" value={title} />}
          {artist && <DetailRow icon={User} label="Artiste" value={artist} />}
          {album && <DetailRow icon={Disc3} label="Album" value={album} />}
          {startedAt && <DetailRow icon={Clock} label="Depuis" value={startedAt} />}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Informations sur le titre en cours non disponibles pour le moment.
        </p>
      )}
    </section>
  );
}