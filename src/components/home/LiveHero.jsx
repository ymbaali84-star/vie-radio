import { Loader2, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";
import { usePlayer } from "@/components/player/PlayerProvider";

const HERO_IMAGE =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/bd196bf87d8384d14aa8f050165527f7_generated_8c4ec2f8.jpg";

function Equalizer({ active }) {
  return (
    <span className="flex h-5 items-end gap-[3px]" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn("w-[3px] rounded-full bg-brand-dove", active ? "vr-bar" : "opacity-30")}
          style={{ height: "100%", animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </span>
  );
}

export default function LiveHero({ onAir }) {
  const { playing, buffering, toggle } = usePlayer();

  const subtitle = onAir
    ? [onAir.title, onAir.host, `${onAir.start_time} — ${onAir.end_time}`]
        .filter(Boolean)
        .join(" · ")
    : "VIE RADIO reste en direct 24h/24";

  return (
    <div className="overflow-hidden rounded-[28px] border border-night-400 bg-night-850 shadow-[0_20px_50px_-24px_#000]">
      <Image
        src={HERO_IMAGE}
        alt="Studio VIE RADIO"
        className="aspect-[4/3] w-full"
        fittingType="fill"
      />

      <div className="flex flex-col gap-1.5 px-5 pb-6 pt-5">
        <span className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-brand-gold">
          Aujourd'hui
        </span>
        <h1 className="font-display text-[2rem] font-bold leading-[1.1] tracking-[-0.01em] text-cream">
          À l'antenne
        </h1>
        <p className="text-[13px] leading-relaxed text-cream/60">{subtitle}</p>

        <div className="mt-3 flex items-center gap-3.5">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Mettre en pause" : "Écouter le direct"}
            className="grid h-[68px] w-[68px] place-items-center rounded-full bg-brand-red text-white shadow-[0_16px_36px_-10px_rgba(227,27,35,0.9)] transition hover:brightness-110 active:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand-dove"
          >
            {buffering && !playing ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : playing ? (
              <Pause className="h-6 w-6" fill="currentColor" />
            ) : (
              <Play className="ml-1 h-6 w-6" fill="currentColor" />
            )}
          </button>
          <Equalizer active={playing} />
        </div>
      </div>
    </div>
  );
}