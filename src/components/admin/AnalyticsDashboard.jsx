import { useEffect, useState } from "react";
import { Headphones, Heart, Loader2, TrendingUp, Trophy } from "lucide-react";
import { base44 } from "@/api/base44Client";
import DailyListensChart from "@/components/admin/DailyListensChart";
import ShowRanking from "@/components/admin/ShowRanking";
import LiveAudienceCard from "@/components/admin/LiveAudienceCard";
import GoogleAnalyticsCard from "@/components/admin/GoogleAnalyticsCard";

const DAY = 86400000;

function startOfUtcDay(date) {
  const copy = new Date(date);
  copy.setUTCHours(0, 0, 0, 0);
  return copy;
}

/** Tableau de bord : écoutes dans l'application et popularité des émissions. */
export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    const today = startOfUtcDay(new Date());
    const weekStart = new Date(today.getTime() - 6 * DAY);

    Promise.all([
    base44.entities.ListenEvent.count({}),
    base44.entities.ListenEvent.count({ created_date: { $gte: today.toISOString() } }),
    base44.entities.ListenEvent.count({ created_date: { $gte: weekStart.toISOString() } }),
    base44.entities.ListenEvent.aggregate({ query: {}, groupBy: "show_title" }),
    base44.entities.ListenEvent.aggregate({
      query: {},
      dateBucket: { field: "created_date", unit: "day" }
    }),
    base44.entities.ShowAlert.count({})]
    ).
    then(([total, todayCount, weekCount, byShow, byDay, followers]) => {
      if (!alive) return;
      const days = Array.from({ length: 7 }, (_, index) => {
        const day = new Date(weekStart.getTime() + index * DAY);
        const key = day.toISOString().slice(0, 10);
        const row = (byDay.rows || []).find(
          (entry) => String(entry.created_date).slice(0, 10) === key
        );
        return {
          label: day.toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "2-digit",
            timeZone: "UTC"
          }),
          count: row?.count || 0
        };
      });
      const shows = (byShow.rows || []).
      slice().
      sort((first, second) => second.count - first.count);
      setData({ total, todayCount, weekCount, days, shows, followers });
    }).
    catch(() => {
      if (alive) setData(false);
    });

    return () => {
      alive = false;
    };
  }, []);

  if (data === null) {
    return (
      <div className="grid h-40 place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-pink" />
      </div>);

  }

  if (data === false) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
        Les statistiques sont momentanément indisponibles.
      </p>);

  }

  const kpis = [
  { label: "Écoutes aujourd'hui", value: data.todayCount, Icon: Headphones },
  { label: "7 derniers jours", value: data.weekCount, Icon: TrendingUp },
  { label: "Auditeurs abonnés", value: data.followers, Icon: Heart },
  {
    label: "Émission n°1",
    value: data.shows[0]?.show_title || "—",
    Icon: Trophy
  }];


  return (
    <div className="space-y-5">
      <LiveAudienceCard />

      <div className="grid grid-cols-2 gap-3">
        {kpis.map(({ label, value, Icon }) =>
        <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-muted text-brand-pink">
              <Icon className="h-4 w-4" />
            </span>
            <p className="mt-3 truncate font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-lg">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        )}
      </div>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="text-lg font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">Écoutes des 7 derniers jours</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Une écoute est comptée à chaque fois qu'un auditeur lance le direct dans l'application.
        </p>
        <div className="mt-4">
          <DailyListensChart data={data.days} />
        </div>
      </section>

      <GoogleAnalyticsCard />

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-base">Émissions les plus écoutées</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Classement par nombre d'écoutes, toutes périodes confondues ({data.total} au total).
        </p>
        <div className="mt-4">
          <ShowRanking rows={data.shows} />
        </div>
      </section>

      <p className="rounded-2xl border border-dashed border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Les auditeurs en direct sont une estimation : chaque lecteur envoie un signe de vie toutes
        les 30 secondes et seuls ceux des 90 dernières secondes sont comptés. Une écoute enregistrée
        est un démarrage, pas un auditeur unique. Le fournisseur du flux (RadioKing) ne publie pas le
        nombre de connexions au flux lui-même.
      </p>
    </div>);

}