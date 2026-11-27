import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Megaphone, MessageSquare, Heart, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import LiveTopBar from "@/components/home/LiveTopBar";
import LiveHero from "@/components/home/LiveHero";
import QuickActions from "@/components/home/QuickActions";
import OnAirList from "@/components/home/OnAirList";
import SponsorStrip from "@/components/home/SponsorStrip";
import SocialLinks from "@/components/home/SocialLinks";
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
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-night-950" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-5 h-[340px] bg-[radial-gradient(120%_50%_at_50%_-5%,rgba(227,27,35,0.32),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-[560px] lg:max-w-5xl">
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-8">
          <div className="flex flex-col gap-5">
            <LiveTopBar className="vr-rise" />

            <div className="flex items-center gap-2.5 rounded-full border border-night-400 bg-night-700 px-[18px] py-3 text-sm text-cream/50 vr-rise [animation-delay:0.1s]">
              <Search className="h-4 w-4 shrink-0" />
              Aujourd'hui
            </div>

            <div className="vr-rise [animation-delay:0.2s]">
              <LiveHero onAir={onAir} />
            </div>

            <div className="grid grid-cols-2 gap-2.5 vr-rise [animation-delay:0.3s]">
              <Link
                to="/dedicaces"
                className="flex items-center justify-center gap-2 rounded-full border border-night-300 bg-white/5 px-4 py-3 text-sm font-semibold text-cream transition-colors duration-200 hover:border-brand-gold hover:text-brand-dove active:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
              >
                <MessageSquare className="h-4 w-4" /> Dédicace
              </Link>
              <Link
                to="/soutenir"
                className="flex items-center justify-center gap-2 rounded-full border border-brand-gold/50 bg-brand-gold/10 px-4 py-3 text-sm font-semibold text-brand-gold transition-colors duration-200 hover:text-brand-dove active:bg-brand-gold/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
              >
                <Heart className="h-4 w-4" /> Soutenir
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {annonce && (
              <div className="flex items-start gap-3 rounded-[18px] border border-brand-gold/30 bg-brand-gold/10 px-4 py-3.5 vr-rise [animation-delay:0.3s]">
                <Megaphone className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-gold" />
                <div className="min-w-0">
                  <b className="block text-sm text-cream">{annonce.title}</b>
                  <span className="block text-[13px] leading-relaxed text-cream/70">
                    {annonce.message}
                  </span>
                </div>
              </div>
            )}

            <div className="vr-rise [animation-delay:0.4s]">
              <QuickActions />
            </div>

            <div className="flex flex-col gap-3 vr-rise [animation-delay:0.5s]">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <span className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-brand-gold">
                    Aujourd'hui
                  </span>
                  <h2 className="mt-1 font-display text-[22px] font-bold leading-tight text-cream">
                    À l'antenne
                  </h2>
                </div>
                <Link
                  to="/programmes"
                  className="text-xs font-semibold text-brand-red transition-colors duration-200 hover:text-brand-dove focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
                >
                  Toute la grille
                </Link>
              </div>

              <OnAirList today={today} onAir={onAir} loading={shows === null} />
            </div>

            <div className="vr-rise [animation-delay:0.5s]">
              <SponsorStrip banner={banner} />
            </div>

            <div className="vr-rise [animation-delay:0.5s]">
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
        </div>
      </div>
    </div>
  );
}