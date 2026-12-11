import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Megaphone } from "lucide-react";
import { loadAnnonces, loadShows, refreshSponsors } from "@/lib/catalog";
import PullToRefresh from "@/components/PullToRefresh";
import HomeHeader from "@/components/home/HomeHeader";
import OnAirSection from "@/components/home/OnAirSection";
import PubBanner from "@/components/home/PubBanner";
import SponsorStrip from "@/components/home/SponsorStrip";
import SocialLinks from "@/components/home/SocialLinks";
import MusicPlayer from "@/components/music/MusicPlayer";
import PlayerHero from "@/components/player/PlayerHero";
import { usePlayer } from "@/components/player/PlayerProvider";
import { showsForDay, todayKey } from "@/lib/schedule";
import useRotatingSlice from "@/hooks/useRotatingSlice";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "MY VIE RADIO — Écoutez le direct 97.1 FM" },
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
  const { station } = usePlayer();
  const [shows, setShows] = useState(null);
  const [sponsors, setSponsors] = useState([]);
  const [annonces, setAnnonces] = useState([]);
  const [tick, setTick] = useState(0);

  // Les programmes s'affichent en premier ; bannières et annonces arrivent juste après,
  // pour ne pas lancer trois requêtes au même instant sur mobile.
  const load = useCallback((force) => {
    const secondary = () =>
      Promise.all([
        refreshSponsors().then((rows) => setSponsors(rows || [])),
        loadAnnonces(force).then((rows) => setAnnonces(rows || [])),
      ]);
    const primary = loadShows(force).then((rows) => setShows(rows || []));
    if (force) return Promise.all([primary, secondary()]);
    setTimeout(secondary, 800);
    return primary;
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const today = useMemo(() => (shows ? showsForDay(shows, todayKey()) : []), [shows, tick]);

  // Défilement automatique : la grille reste identique, les programmes avancent un par un.
  const rotating = useRotatingSlice(today, 3, 5000);

  // Toutes les bannières actives défilent dans le diaporama publicitaire de l'accueil.
  const activeBanners = sponsors
    .filter((s) => s.active !== false)
    .sort((first, second) => (first.sort_order || 0) - (second.sort_order || 0));
  const banner = activeBanners[0];
  const annonce = annonces[0];

  return (
    <PullToRefresh onRefresh={() => load(true)} className="mx-auto w-full max-w-[520px] lg:max-w-5xl">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <HomeHeader />
            <PlayerHero wave="headphones" />
          </div>
          <OnAirSection
            title="À l'antenne"
            shows={rotating}
            loading={shows === null}
            emptyLabel="Aucune émission programmée aujourd'hui."
          />
          <PubBanner banners={activeBanners} />
        </div>

        <div className="flex flex-col gap-4">
          <MusicPlayer />

          {annonce && (
            <div className="flex items-start gap-3 rounded-[22px] bg-card p-4 ring-1 ring-border vr-rise vr-hover [animation-delay:0.2s]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gold/15 text-brand-gold">
                <Megaphone className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-foreground">{annonce.title}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                  {annonce.message}
                </p>
              </div>
            </div>
          )}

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
      </div>
    </PullToRefresh>
  );
}