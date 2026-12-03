import { cn } from "@/lib/utils";

// Mêmes barres animées que sur la page « Lecteur » : dégradé or/rouge et
// hauteurs identiques, au repos quand la radio est arrêtée.
const WAVE = [16, 28, 40, 24, 46, 32, 18, 42, 26, 36, 16, 30, 44, 22, 34];

export default function SoundWaves({ active }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-3 left-3 flex h-12 items-center rounded-full bg-card/85 px-3 shadow-[0_10px_24px_-16px_rgba(24,26,48,0.7)] ring-1 ring-border backdrop-blur"
    >
      <div className="flex h-12 items-center gap-[3px]">
        {WAVE.map((height, index) => (
          <i
            key={index}
            className={cn(
              "w-[3px] rounded-full bg-gradient-to-t from-brand-red to-brand-pink",
              active ? "vr-wave" : "opacity-30"
            )}
            style={{ height: `${height}px`, animationDelay: `${(index % 5) * 0.12}s` }}
          />
        ))}
      </div>
    </div>
  );
}