import { cn } from "@/lib/utils";

// Ondes sonores décoratives sous le diaporama : elles dansent pendant la lecture
// du direct et restent au repos quand la radio est arrêtée.
const BARS = [0.35, 0.6, 0.85, 0.5, 1, 0.7, 0.45, 0.9, 0.6, 0.8, 0.4, 0.65, 0.95, 0.5, 0.75, 0.35];

export default function SoundWaves({ active }) {
  return (
    <div aria-hidden="true" className="flex h-7 items-end justify-center gap-[3px] px-4 pt-2">
      {BARS.map((height, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] origin-bottom rounded-full bg-brand-pink/70",
            active ? "vr-bar" : "scale-y-[0.3]"
          )}
          style={{
            height: `${Math.round(height * 100)}%`,
            animationDelay: `${(i % 6) * 0.09}s`,
            animationDuration: `${0.75 + (i % 4) * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}