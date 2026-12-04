import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Megaphone } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PullToRefresh from "@/components/PullToRefresh";
import HomeHeader from "@/components/home/HomeHeader";
import SearchBar from "@/components/home/SearchBar";
import FeatureCard from "@/components/home/FeatureCard";
import OnAirSection from "@/components/home/OnAirSection";
import SponsorStrip from "@/components/home/SponsorStrip";
import SocialLinks from "@/components/home/SocialLinks";
import MusicPlayer from "@/components/music/MusicPlayer";
import { usePlayer } from "@/components/player/PlayerProvider";
import { showOnAir, showsForDay, todayKey } from "@/lib/schedule";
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
  const { station, setNowPlaying } = usePlayer();
  const [shows, setShows] = useState(null);
  const [sponsors, setSponsors] = useState([]);
  const [annonces, setAnnonces] = useState([]);
  const [query, setQuery] = useState("");
  const [tick, setTick] = useState(0);

  const load = useCallback(
    () =>
      Promise.all([
        base44.entities.Show.list().then((rows) => setShows(rows || [])),
        base44.entities.SponsorBanner.list().then((rows) => setSponsors(rows || [])),
        base44.entities.Annonce.filter({ active: true }).then((rows) => setAnnonces(rows || [])),
      ]),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const onAir = useMemo(() => (shows ? showOnAir(shows) : null), [shows, tick]);
  const today = useMemo(() => (shows ? showsForDay(shows, todayKey()) : []), [shows, tick]);

  useEffect(() => {
    setNowPlaying(onAir ? { title: onAir.title, host: onAir.host, image: onAir.image_url } : null);
  }, [onAir, setNowPlaying]);

  const searching = query.trim().length > 0;

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || !shows) return [];
    return shows.filter((show) =>
      `${show.title || ""} ${show.host || ""}`.toLowerCase().includes(needle)
    );
  }, [query, shows]);

  // Défilement automatique : la grille reste identique, les programmes avancent un par un.
  const rotating = useRotatingSlice(today, 3, 5000);
  const shown = searching ? results.slice(0, 6) : rotating;

  const banner = sponsors.find((s) => s.active !== false);
  const annonce = annonces[0];

  return (
    <PullToRefresh onRefresh={load} className="mx-auto w-full max-w-[520px] lg:max-w-5xl">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4">
          <HomeHeader />
          <SearchBar value={query} onChange={setQuery} />
          <FeatureCard show={onAir} />
          <OnAirSection
            title={searching ? "Résultats" : "À l'antenne"}
            shows={shown}
            loading={shows === null}
            emptyLabel={
              searching
                ? "Aucune émission ne correspond à votre recherche."
                : "Aucune émission programmée aujourd'hui."
            }
          />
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