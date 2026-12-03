import { cn } from "@/lib/utils";

// Mêmes barres animées que sur la page « Lecteur » : dégradé or/rouge et
// hauteurs identiques, au repos quand la radio est arrêtée.
const WAVE = [16, 28, 40, 24, 46, 32, 18, 42, 26, 36, 16, 30, 44, 22, 34];

export default function SoundWaves({ active }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-3 left-3 flex h-12 items-center"
    >
      <div className="flex h-12 items-center gap-[6px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
        {WAVE.map((height, index) => (
          <i
            key={index}
            className={cn(
              "w-[6px] rounded-full bg-gradient-to-t from-brand-red to-brand-pink",
              active ? "vr-wave" : "opacity-30"
            )}
            style={{ height: `${height}px`, animationDelay: `${(index % 5) * 0.12}s` }}
          />
        ))}
      </div>
    </div>
  );
}