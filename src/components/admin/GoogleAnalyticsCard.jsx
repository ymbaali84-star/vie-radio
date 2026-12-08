import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Loader2 } from "lucide-react";
import { getGaOverview, getGaReport, saveGaProperty } from "@/lib/analytics-fns";
import GaDailyChart from "@/components/admin/GaDailyChart";

const POLL_MS = 60000;

function shortLabel(date) {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

function longLabel(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** Audience du site mesurée par Google Analytics, partagée entre tous les administrateurs. */
export default function GoogleAnalyticsCard() {
  const loadOverview = useServerFn(getGaOverview);
  const loadReport = useServerFn(getGaReport);
  const saveProperty = useServerFn(saveGaProperty);

  const [overview, setOverview] = useState(null);
  const [report, setReport] = useState(null);
  const [reportFailed, setReportFailed] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    loadOverview()
      .then((result) => {
        if (alive) setOverview(result);
      })
      .catch(() => {
        if (alive) setOverview({ connected: false, properties: [], propertyId: "" });
      });
    return () => {
      alive = false;
    };
  }, []);

  const propertyId = overview?.propertyId || "";
  const showPicker = Boolean(overview?.connected) && (choosing || !propertyId);

  useEffect(() => {
    if (!propertyId || showPicker) return undefined;
    let alive = true;
    let timer = null;

    const load = () => {
      loadReport({ data: { propertyId } })
        .then((result) => {
          if (!alive) return;
          setReport(result);
          setReportFailed(false);
        })
        .catch(() => {
          if (alive) setReportFailed(true);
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
  }, [propertyId, showPicker]);

  const choose = async (value) => {
    if (!value) return;
    setSaving(true);
    try {
      await saveProperty({ data: { propertyId: value } });
      setOverview((prev) => ({ ...prev, propertyId: value }));
      setReport(null);
      setChoosing(false);
    } finally {
      setSaving(false);
    }
  };

  const days = (report?.days || []).map((row) => ({ ...row, label: shortLabel(row.date) }));
  const busiest = [...(report?.days || [])]
    .filter((row) => row.users > 0)
    .sort((first, second) => second.users - first.users)
    .slice(0, 3);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Audience du site (Google Analytics)</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Visiteurs de myvieradio.com — ce n'est pas une mesure du flux audio.
          </p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-brand-pink">
          <Activity className="h-4 w-4" />
        </span>
      </div>

      {!overview && (
        <div className="grid h-24 place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-brand-pink" />
        </div>
      )}

      {overview && !overview.connected && (
        <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-4 text-xs leading-relaxed text-muted-foreground">
          Google Analytics n'est pas encore autorisé pour l'application. L'administrateur principal
          doit autoriser le compte Google depuis Base44 ; les statistiques apparaîtront ici pour tous
          les administrateurs.
        </p>
      )}

      {overview?.connected && overview.properties.length === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-4 text-xs text-muted-foreground">
          Aucune propriété Google Analytics n'est accessible avec ce compte.
        </p>
      )}

      {showPicker && overview.properties.length > 0 && (
        <div className="mt-4 space-y-2">
          <label htmlFor="ga-property" className="text-xs font-semibold text-muted-foreground">
            Propriété à afficher
          </label>
          <select
            id="ga-property"
            value={propertyId}
            disabled={saving}
            onChange={(event) => choose(event.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="">Choisir une propriété…</option>
            {overview.properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
                {property.account ? ` — ${property.account}` : ""}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Ce choix est enregistré pour tous les administrateurs.
          </p>
        </div>
      )}

      {overview?.connected && propertyId && !showPicker && (
        <div className="mt-4 space-y-4">
          {!report && !reportFailed && (
            <div className="grid h-24 place-items-center">
              <Loader2 className="h-5 w-5 animate-spin text-brand-pink" />
            </div>
          )}

          {reportFailed && (
            <p className="rounded-xl border border-dashed border-border px-4 py-4 text-center text-xs text-muted-foreground">
              Les chiffres Google Analytics sont momentanément indisponibles.
            </p>
          )}

          {report && (
            <>
              <div className="flex items-end justify-between gap-3">
                <div className="flex items-end gap-2">
                  <p className="font-display text-4xl font-semibold leading-none">
                    {report.realtime.activeUsers}
                  </p>
                  <p className="pb-1 text-xs text-muted-foreground">
                    visiteur{report.realtime.activeUsers > 1 ? "s" : ""} sur les 30 dernières minutes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChoosing(true)}
                  className="shrink-0 text-xs font-semibold text-brand-pink hover:opacity-80"
                >
                  Changer
                </button>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Visiteurs actifs par jour — 28 derniers jours
                </p>
                <div className="mt-2">
                  <GaDailyChart data={days} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Somme des visiteurs actifs par jour : {report.total}
                  {report.timeZone ? ` · fuseau du rapport : ${report.timeZone}` : ""}
                </p>
              </div>

              {busiest.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Jours les plus populaires
                  </p>
                  <ul className="mt-2 space-y-2">
                    {busiest.map((row) => (
                      <li
                        key={row.date}
                        className="flex items-center justify-between gap-3 text-sm capitalize"
                      >
                        <span className="min-w-0 truncate">{longLabel(row.date)}</span>
                        <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                          {row.users} visiteur{row.users > 1 ? "s" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}