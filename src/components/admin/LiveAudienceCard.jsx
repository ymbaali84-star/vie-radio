import { useEffect, useState } from "react";
import { Headphones, Loader2 } from "lucide-react";
import { getLiveAudience } from "@/lib/analytics-fns";

const POLL_MS = 30000;

/** Auditeurs à l'écoute maintenant, d'après les signes de vie du lecteur. */
export default function LiveAudienceCard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer = null;

    const load = () => {
      getLiveAudience()
        .then((result) => {
          if (!alive) return;
          setData(result);
          setFailed(false);
        })
        .catch(() => {
          if (alive) setFailed(true);
        })
        .finally(() => {
          if (alive) timer = window.setTimeout(load, POLL_MS);
        });
    };

    load();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Auditeurs en direct</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Estimation : lecteurs ayant donné signe de vie dans les 90 dernières secondes.
          </p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gold/15 text-brand-gold">
          <Headphones className="h-4 w-4" />
        </span>
      </div>

      {!data && !failed && (
        <div className="grid h-24 place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-brand-pink" />
        </div>
      )}

      {!data && failed && (
        <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-4 text-center text-xs text-muted-foreground">
          Mesure momentanément indisponible.
        </p>
      )}

      {data && (
        <>
          <div className="mt-4 flex items-end gap-2">
            <p className="font-display text-4xl font-semibold leading-none">{data.active}</p>
            <p className="pb-1 text-xs text-muted-foreground">
              auditeur{data.active > 1 ? "s" : ""} à l'écoute
            </p>
          </div>

          {data.shows.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {data.shows.slice(0, 4).map((row) => (
                <li key={row.title} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate text-muted-foreground">{row.title}</span>
                  <span className="shrink-0 text-xs font-semibold">{row.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">
              Personne n'écoute depuis l'application en ce moment.
            </p>
          )}
        </>
      )}
    </section>
  );
}