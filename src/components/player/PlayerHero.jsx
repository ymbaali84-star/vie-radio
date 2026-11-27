import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2, Pause, Play, MessageSquare, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATION } from "@/lib/brand";
import { Image } from "@/components/ui/image";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/AuthContext";
import LiveTopBar from "@/components/home/LiveTopBar";
import { base44 } from "@/api/base44Client";
import { showOnAir } from "@/lib/schedule";

const DISC_IMAGE =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/5aec70e04d66f9535c5c59a3df880ea5_generated_f297456d.jpg";
const AVATAR_IMAGE =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/452e0cb695578af0fca3658ec7739080_generated_3d49ad60.jpg";

const WAVE = [20, 36, 52, 30, 60, 42, 24, 56, 34, 48, 22, 40, 54, 28, 44];

export default function PlayerHero() {
  const { playing, buffering, error, toggle, nowPlaying, setNowPlaying, configured } = usePlayer();
  const { user } = useAuth();

  useEffect(() => {
    base44.entities.Show.list()
      .then((rows) => {
        const current = showOnAir(rows || []);
        setNowPlaying(current ? { title: current.title, host: current.host } : null);
      })
      .catch(() => setNowPlaying(null));
  }, [setNowPlaying]);

  const title = nowPlaying?.title || "VIE RADIO en direct";
  const subtitle = nowPlaying?.host ? `Avec ${nowPlaying.host}` : STATION.slogan;

  const status = !configured
    ? "Le flux en direct n'est pas encore configuré."
    : error === "reconnecting"
      ? "Connexion interrompue — reconnexion automatique…"
      : buffering
        ? "Connexion au direct…"
        : null;

  return (
    <div className="flex flex-col items-center gap-0 text-center">
      <LiveTopBar className="w-full vr-rise" />

      <div className="relative mt-9 grid h-[290px] w-[290px] place-items-center vr-rise [animation-delay:0.1s]">
        <span className="absolute inset-0 rounded-full border border-brand-gold/30 vr-halo" />
        <span className="absolute inset-0 rounded-full border border-brand-gold/30 vr-halo [animation-delay:1.5s]" />
        <div className="h-[260px] w-[260px] overflow-hidden rounded-full border-[3px] border-brand-gold/50 shadow-[0_30px_60px_-20px_rgba(227,27,35,0.6)]">
          <Image
            src={DISC_IMAGE}
            alt="Pochette VIE RADIO"
            className="h-[260px] w-[260px] rounded-full vr-spin"
            fittingType="fill"
          />
        </div>
        <span className="absolute h-11 w-11 rounded-full border-[3px] border-brand-gold bg-night-950" />
      </div>

      <p className="mt-9 text-[0.6rem] font-bold uppercase tracking-[0.28em] text-brand-gold vr-rise [animation-delay:0.2s]">
        {STATION.frequency} · Abidjan
      </p>
      <h1 className="mt-2 font-display text-[2rem] font-bold leading-[1.1] text-cream vr-rise [animation-delay:0.2s]">
        {title}
      </h1>
      <p className="mt-1.5 text-[13px] text-cream/60 vr-rise [animation-delay:0.2s]">{subtitle}</p>

      <div className="mt-7 flex h-16 items-center justify-center gap-1 vr-rise [animation-delay:0.3s]">
        {WAVE.map((height, i) => (
          <i
            key={i}
            className="w-1 rounded-[3px] bg-gradient-to-b from-brand-dove to-brand-red vr-wave"
            style={{ height: `${height}px`, animationDelay: `${(i % 5) * 0.15}s` }}
          />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center vr-rise [animation-delay:0.3s]">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Mettre en pause" : "Écouter le direct"}
          className="grid h-[84px] w-[84px] place-items-center rounded-full bg-brand-red text-white shadow-[0_16px_36px_-10px_rgba(227,27,35,0.9)] transition hover:brightness-110 active:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand-dove"
        >
          {buffering && !playing ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : playing ? (
            <Pause className="h-7 w-7" fill="currentColor" />
          ) : (
            <Play className="ml-1 h-7 w-7" fill="currentColor" />
          )}
        </button>
      </div>

      <div className="mt-8 grid w-full grid-cols-2 gap-2.5 vr-rise [animation-delay:0.4s]">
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

      {!configured && user?.role === "admin" && (
        <Link
          to="/admin"
          className="mt-5 flex w-full items-center gap-3 rounded-[18px] border border-night-500 bg-night-800 px-3.5 py-3 text-left transition-colors hover:border-night-300 vr-rise [animation-delay:0.5s]"
        >
          <span className="h-[46px] w-[46px] shrink-0 overflow-hidden rounded-full bg-night-600">
            <Image src={AVATAR_IMAGE} alt="Animateur VIE RADIO" className="h-[46px] w-[46px]" />
          </span>
          <span className="min-w-0">
            <b className="block truncate text-sm font-semibold text-cream">{title}</b>
            <small className="block text-xs text-cream/55">
              Configurer le flux dans l'administration
            </small>
          </span>
        </Link>
      )}

      {status && (
        <p
          className={cn(
            "mt-3 max-w-[300px] text-xs leading-relaxed vr-rise [animation-delay:0.5s]",
            error === "reconnecting" ? "text-brand-dove" : "text-cream/55"
          )}
        >
          {status}
        </p>
      )}
    </div>
  );
}