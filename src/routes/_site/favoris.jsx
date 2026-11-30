import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BellRing, CalendarDays, LogIn } from "lucide-react";
import { base44 } from "@/api/base44Client";
import FavoriteShowCard from "@/components/shows/FavoriteShowCard";
import useShowAlerts from "@/hooks/useShowAlerts";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_site/favoris")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Mes émissions favorites — VIE RADIO 97.1 FM" },
      {
        name: "description",
        content:
          "Retrouvez vos émissions favorites de VIE RADIO et recevez une alerte dès qu'elles passent à l'antenne.",
      },
    ],
  }),
  component: FavorisPage,
});

function FavorisPage() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const alerts = useShowAlerts();
  const [shows, setShows] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.Show.list()
      .then((rows) => {
        if (alive) setShows(rows || []);
      })
      .catch(() => {
        if (alive) setShows([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const favourites = (alerts.alerts || [])
    .map((alert) => (shows || []).find((show) => show.id === alert.show_id))
    .filter(Boolean);

  const loading = isLoadingAuth || alerts.loading || shows === null;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Mes alertes
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Mes favoris</h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Vos émissions préférées, avec leur prochain passage. Vous êtes prévenu dès que l'une
          d'elles prend l'antenne.
        </p>
      </header>

      {isLoadingAuth ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : !isAuthenticated ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-red/15 text-brand-pink">
            <BellRing className="h-5 w-5" />
          </span>
          <p className="mt-3 font-display text-lg font-semibold">Gardez vos émissions favorites</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            Connectez-vous pour retrouver vos favoris et recevoir leurs alertes, sur tous vos
            appareils.
          </p>
          <button
            type="button"
            onClick={() => navigateToLogin()}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full vr-grad px-5 text-sm font-semibold text-brand-ink"
          >
            <LogIn className="h-4 w-4" /> Se connecter
          </button>
        </div>
      ) : loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : favourites.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-red/15 text-brand-pink">
            <CalendarDays className="h-5 w-5" />
          </span>
          <p className="mt-3 font-display text-lg font-semibold">Aucune émission favorite</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            Touchez la cloche d'une émission dans la grille pour l'ajouter à vos favoris.
          </p>
          <Link
            to="/programmes"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full vr-grad px-5 text-sm font-semibold text-brand-ink"
          >
            Voir la grille des programmes
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {favourites.map((show) => (
            <FavoriteShowCard
              key={show.id}
              show={show}
              busy={alerts.busyId === show.id}
              onRemove={() => alerts.toggle(show)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}