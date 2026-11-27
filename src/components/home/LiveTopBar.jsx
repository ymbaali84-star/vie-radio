import { cn } from "@/lib/utils";
import { usePlayer } from "@/components/player/PlayerProvider";

const QUALITIES = [
  { key: "high", label: "Haute" },
  { key: "low", label: "Éco" },
];

export default function LiveTopBar({ className }) {
  const { quality, setQuality } = usePlayer();

  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <span className="inline-flex items-center gap-2 rounded-full border border-brand-red/50 bg-brand-red/15 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.22em] text-cream">
        <span className="h-[7px] w-[7px] rounded-full bg-brand-red vr-dot" />
        En direct
      </span>

      <div className="flex items-center gap-1 rounded-full border border-night-400 bg-night-700 p-1">
        {QUALITIES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setQuality(key)}
            aria-pressed={quality === key}
            className={cn(
              "rounded-full px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove",
              quality === key
                ? "bg-cream text-night-950"
                : "text-cream/50 hover:text-brand-dove"
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}