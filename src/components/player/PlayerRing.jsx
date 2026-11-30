import ArtworkCrossfade from "@/components/player/ArtworkCrossfade";
import { usePlayer } from "@/components/player/PlayerProvider";
import { cn } from "@/lib/utils";

const FALLBACK_ART =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/5aec70e04d66f9535c5c59a3df880ea5_generated_f297456d.jpg";

const chipBase =
  "absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[12px] font-bold uppercase tracking-[0.06em] shadow-[0_8px_18px_-10px_rgba(24,26,48,0.8)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink";

export default function PlayerRing({ title, image, alt }) {
  const { playing, quality, setQuality } = usePlayer();

  return (
    <div className="relative mx-auto mt-7 grid h-[258px] w-[258px] place-items-center vr-rise [animation-delay:0.1s]">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="46" fill="none" strokeWidth="1.2" className="stroke-border" />
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="url(#vr-ring-gradient)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="72 217.03"
          className={playing ? "vr-ring-arc" : "opacity-40"}
        />
        <defs>
          <linearGradient id="vr-ring-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E5B223" />
            <stop offset="55%" stopColor="#F2CE63" />
            <stop offset="100%" stopColor="#A9760A" />
          </linearGradient>
        </defs>
      </svg>

      <div className="h-[212px] w-[212px] overflow-hidden rounded-full bg-card p-1 shadow-[0_34px_64px_-30px_rgba(201,147,26,0.8)] ring-1 ring-border">
        <div className="h-full w-full overflow-hidden rounded-full vr-spin">
          <ArtworkCrossfade
            src={image}
            fallback={FALLBACK_ART}
            alt={alt || title}
            className="h-full w-full rounded-full"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setQuality("low")}
        aria-pressed={quality === "low"}
        aria-label="Économie de données"
        className={cn(
          chipBase,
          "left-0",
          quality === "low" ? "vr-grad text-brand-ink" : "bg-card text-foreground/60 ring-1 ring-border"
        )}
      >
        Éco
      </button>
      <button
        type="button"
        onClick={() => setQuality("high")}
        aria-pressed={quality === "high"}
        aria-label="Flux haute qualité"
        className={cn(
          chipBase,
          "right-0",
          quality === "high" ? "vr-grad text-brand-ink" : "bg-card text-foreground/60 ring-1 ring-border"
        )}
      >
        HD
      </button>
    </div>
  );
}