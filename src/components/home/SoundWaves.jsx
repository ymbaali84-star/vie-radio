import { cn } from "@/lib/utils";

// Ondes sonores décoratives alignées avec le bouton d'écoute : elles dansent
// pendant la lecture du direct et restent au repos quand la radio est arrêtée.
const BARS = [0.35, 0.6, 0.85, 0.5, 1, 0.7, 0.45, 0.9, 0.6, 0.8, 0.4, 0.65, 0.95, 0.5, 0.75, 0.35];

export default function SoundWaves({ active }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-3 left-3 flex h-12 items-center rounded-full bg-card/85 px-3 shadow-[0_10px_24px_-16px_rgba(24,26,48,0.7)] ring-1 ring-border backdrop-blur"
    >
      <div className="flex h-5 items-end gap-[3px]">
        {BARS.map((height, i) => (
          <span
            key={i}
            className={cn(
              "w-[3px] origin-bottom rounded-full bg-brand-pink",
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
    </div>
  );
}