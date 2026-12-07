import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, Mic, Radio } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BackButton from "@/components/BackButton";
import { Image } from "@/components/ui/image";
import { DAY_LABELS, nextBroadcast, showOnAir } from "@/lib/schedule";
import useShowAlerts from "@/hooks/useShowAlerts";
import ShowAlertButton from "@/components/shows/ShowAlertButton";

/** Fiche complète d'une émission : visuel, horaires et texte de présentation. */
export default function ShowDetail({ showId }) {
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const alerts = useShowAlerts();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    base44.entities.Show.get(showId)
      .then((row) => alive && setShow(row || null))
      .catch(() => alive && setShow(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [showId]);

  const live = useMemo(() => (show ? showOnAir([show]) : null), [show]);
  const next = useMemo(() => (show ? nextBroadcast(show) : null), [show]);

  if (loading) {
    return (
      <div className="space-y-4">
        <BackButton />
        <div className="h-52 animate-pulse rounded-2xl bg-muted" />
        <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (!show) {
    return (
      <div className="space-y-5">
        <BackButton />
        <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
          Cette émission est introuvable.
        </p>
      </div>
    );
  }

  const days = DAY_LABELS.filter((day) => show.days?.includes(day.key)).map((day) => day.label);
  const paragraphs = (show.details || show.description || "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <article className="space-y-5">
      <div className="flex items-center gap-3">
        <BackButton />
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Programme
        </p>
      </div>

      <header className="space-y-4">
        {show.image_url ? (
          <span className="block overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
            <Image src={show.image_url} alt={show.title} className="block h-auto w-full" fittingType="fit" />
          </span>
        ) : (
          <span className="grid h-32 w-full place-items-center rounded-2xl bg-muted">
            <Mic className="h-8 w-8 text-brand-forest" />
          </span>
        )}

        <div>
          {live && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full vr-grad px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-ink">
              <Radio className="h-3 w-3" /> En direct
            </span>
          )}
          <h1 className="font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-2xl leading-snug">
            {show.title}
          </h1>
          {show.host && <p className="mt-1 text-sm text-foreground/70">{show.host}</p>}
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" /> {show.start_time} — {show.end_time}
            {days.length > 0 && ` · ${days.join(", ")}`}
          </p>
          {!live && next && (
            <p className="mt-1 text-xs text-muted-foreground">
              Prochain direct : {next.dayLabel} à {next.time}
            </p>
          )}
        </div>
      </header>

      <div className="flex items-center gap-3">
        <Link
          to="/lecteur"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full vr-grad text-sm font-semibold text-brand-ink">
          <Radio className="h-4 w-4" /> Écouter en direct
        </Link>
        <ShowAlertButton
          label={show.title}
          active={alerts.isFollowing(show.id)}
          busy={alerts.busyId === show.id}
          onClick={() => alerts.toggle(show)}
        />
      </div>

      {paragraphs.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border bg-card px-5 py-5">
          {paragraphs.map((block, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? "text-base font-medium leading-relaxed text-foreground"
                  : "text-sm leading-relaxed text-muted-foreground"
              }>
              {block}
            </p>
          ))}
        </section>
      )}
    </article>
  );
}