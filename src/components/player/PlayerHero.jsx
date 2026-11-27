import { Link } from "@tanstack/react-router";
import { Play, Pause, Loader2, Wifi, Signal, MessageSquare, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { LOGO_URL, STATION } from "@/lib/brand";
import { Image } from "@/components/ui/image";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/AuthContext";

function Equalizer({ active }) {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full bg-brand-gold",
            active ? "vr-bar" : "opacity-30"
          )}
          style={{ height: "100%", animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </span>
  );
}

export default function PlayerHero() {
  const { playing, buffering, error, quality, setQuality, toggle, nowPlaying, configured } =
    usePlayer();
  const { user } = useAuth();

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
    <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-ink text-cream shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(227,27,35,0.35),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 vr-grain opacity-40" />

      <div className="relative px-6 pb-8 pt-7 sm:px-10 sm:pb-10 sm:pt-9">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-red/40 bg-brand-red/15 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-cream">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-red opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-red" />
            </span>
            En direct
          </span>

          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
            {[
              { key: "high", label: "Haute", Icon: Wifi },
              { key: "low", label: "Éco", Icon: Signal },
            ].map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setQuality(key)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] transition-colors",
                  quality === key
                    ? "bg-cream text-ink"
                    : "text-cream/55 hover:text-cream"
                )}
                aria-pressed={quality === key}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center text-center">
          <div className="relative grid place-items-center">
            <span className="absolute h-40 w-40 rounded-full border border-brand-gold/20 vr-halo" />
            <span className="absolute h-40 w-40 rounded-full border border-brand-gold/20 vr-halo [animation-delay:1.2s]" />
            <div
              className={cn(
                "relative h-32 w-32 overflow-hidden rounded-full border border-brand-gold/40 bg-white/5 p-2 shadow-2xl transition-transform duration-700 sm:h-36 sm:w-36",
                playing && "scale-105"
              )}
            >
              <Image
                src={LOGO_URL}
                alt="Logo VIE RADIO"
                className="h-full w-full rounded-full"
                fittingType="fit"
              />
            </div>
          </div>

          <p className="mt-6 text-[0.62rem] font-semibold uppercase tracking-[0.32em] text-brand-gold">
            {STATION.frequency} · Abidjan
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-1.5 max-w-xs text-sm text-cream/60">{subtitle}</p>

          <div className="mt-7 flex items-center gap-5">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Mettre en pause" : "Écouter le direct"}
              className={cn(
                "group relative grid h-20 w-20 place-items-center rounded-full bg-brand-red text-cream shadow-[0_18px_40px_-12px_rgba(227,27,35,0.9)] transition-transform duration-300 hover:scale-105 active:scale-95",
                playing && "bg-brand-forest"
              )}
            >
              {buffering && !playing ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : playing ? (
                <Pause className="h-7 w-7" fill="currentColor" />
              ) : (
                <Play className="ml-1 h-7 w-7" fill="currentColor" />
              )}
            </button>
            <Equalizer active={playing} />
          </div>

          {status && (
            <p
              className={cn(
                "mt-4 max-w-xs text-xs leading-relaxed",
                error === "reconnecting" ? "text-brand-dove" : "text-cream/50"
              )}
            >
              {status}
            </p>
          )}

          {!configured && user?.role === "admin" && (
            <Link
              to="/admin"
              className="mt-3 rounded-full border border-brand-gold/40 px-4 py-1.5 text-xs font-medium text-brand-gold"
            >
              Configurer le flux dans l'administration
            </Link>
          )}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <Link
            to="/dedicaces"
            className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-cream transition-colors hover:border-brand-gold/50 hover:text-brand-gold"
          >
            <MessageSquare className="h-4 w-4" /> Dédicace
          </Link>
          <Link
            to="/soutenir"
            className="flex items-center justify-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-4 py-3 text-sm font-medium text-brand-gold transition-colors hover:bg-brand-gold/20"
          >
            <Heart className="h-4 w-4" /> Soutenir
          </Link>
        </div>
      </div>
    </section>
  );
}