import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Clock, Megaphone } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PlayerHero from "@/components/player/PlayerHero";
import QuickActions from "@/components/home/QuickActions";
import SocialLinks from "@/components/home/SocialLinks";
import SponsorStrip from "@/components/home/SponsorStrip";
import { usePlayer } from "@/components/player/PlayerProvider";
import { showOnAir, showsForDay, todayKey } from "@/lib/schedule";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "VIE RADIO — Écoutez le direct 97.1 FM" },
      {
        name: "description",
        content:
          "Écoutez VIE RADIO 97.1 FM en direct, envoyez vos dédicaces et soutenez la radio qui donne la vie.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { station, setNowPlaying } = usePlayer();
  const [shows, setShows] = useState(null);
  const [sponsors, setSponsors] = useState([]);
  const [annonces, setAnnonces] = useState([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    base44.entities.Show.list().then((rows) => setShows(rows || []));
    base44.entities.SponsorBanner.list().then((rows) => setSponsors(rows || []));
    base44.entities.Annonce.filter({ active: true }).then((rows) => setAnnonces(rows || []));
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const onAir = useMemo(() => (shows ? showOnAir(shows) : null), [shows, tick]);
  const today = useMemo(() => (shows ? showsForDay(shows, todayKey()) : []), [shows, tick]);

  useEffect(() => {
    setNowPlaying(onAir ? { title: onAir.title, host: onAir.host } : null);
  }, [onAir, setNowPlaying]);

  const banner = sponsors.find((s) => s.active !== false);
  const annonce = annonces[0];

  return (
    <div className="space-y-6">
      <PlayerHero />

      {annonce && (
        <div className="flex items-start gap-3 rounded-2xl border border-brand-gold/30 bg-brand-gold/10 px-4 py-3">
          <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{annonce.title}</p>
            <p className="text-sm text-foreground/70">{annonce.message}</p>
          </div>
        </div>
      )}

      <QuickActions />

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Aujourd'hui
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold">À l'antenne</h2>
          </div>
          <Link to="/programmes" className="text-xs font-medium text-brand-red hover:underline">
            Toute la grille
          </Link>
        </div>

        {shows === null ? (
          <div className="h-32 animate-pulse rounded-2xl bg-muted" />
        ) : today.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
            Aucune émission programmée aujourd'hui. VIE RADIO reste en direct 24h/24.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {today.map((show) => {
              const live = onAir?.id === show.id;
              return (
                <li key={show.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 truncate font-medium text-foreground">
                      {show.title}
                      {live && (
                        <span className="rounded-full bg-brand-red px-2 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-white">
                          Direct
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{show.host}</p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground/70">
                    <Clock className="h-3 w-3" />
                    {show.start_time} — {show.end_time}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <SponsorStrip banner={banner} />
      <SocialLinks
        links={{
          facebook: station?.facebook_url,
          tiktok: station?.tiktok_url,
          youtube: station?.youtube_url,
          instagram: station?.instagram_url,
        }}
      />
    </div>
  );
}