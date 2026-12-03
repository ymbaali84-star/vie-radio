import { cn } from "@/lib/utils";

// Light, non-interactive gold particles. Positions are fixed so the server and
// client render exactly the same markup. `contained` scopes them to a parent box
// (the slideshow) and boosts their glow so they read over the photos.
const PARTICLES = [
  { left: 4, top: 8, size: 12, delay: 0, duration: 3.5, opacity: 0.3 },
  { left: 18, top: 26, size: 7, delay: 2.4, duration: 2.8, opacity: 0.4 },
  { left: 33, top: 6, size: 9, delay: 4.1, duration: 3.8, opacity: 0.26 },
  { left: 47, top: 34, size: 6, delay: 1.2, duration: 2.8, opacity: 0.35 },
  { left: 62, top: 14, size: 11, delay: 3.3, duration: 3.5, opacity: 0.28 },
  { left: 78, top: 30, size: 7, delay: 5.6, duration: 2.8, opacity: 0.34 },
  { left: 92, top: 10, size: 9, delay: 2, duration: 4.1, opacity: 0.24 },
  { left: 9, top: 48, size: 6, delay: 6.2, duration: 3.1, opacity: 0.3 },
  { left: 25, top: 62, size: 11, delay: 0.8, duration: 3.8, opacity: 0.22 },
  { left: 41, top: 52, size: 7, delay: 4.8, duration: 2.8, opacity: 0.26 },
  { left: 57, top: 70, size: 9, delay: 2.7, duration: 3.5, opacity: 0.24 },
  { left: 73, top: 56, size: 6, delay: 6.9, duration: 2.4, opacity: 0.32 },
  { left: 88, top: 66, size: 11, delay: 1.6, duration: 3.8, opacity: 0.2 },
  { left: 14, top: 80, size: 9, delay: 5.1, duration: 3.5, opacity: 0.26 },
  { left: 31, top: 90, size: 6, delay: 3.8, duration: 2.8, opacity: 0.3 },
  { left: 52, top: 84, size: 7, delay: 7.4, duration: 4.1, opacity: 0.22 },
  { left: 68, top: 92, size: 11, delay: 0.4, duration: 3.1, opacity: 0.18 },
  { left: 84, top: 86, size: 7, delay: 4.4, duration: 3.8, opacity: 0.26 },
];

export default function Particles({ contained = false }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none overflow-hidden",
        contained ? "absolute inset-0 z-10" : "fixed inset-0 z-0"
      )}
    >
      {PARTICLES.map((particle, index) => (
        <span
          key={index}
          className={cn(
            "vr-particle absolute rounded-full bg-brand-red",
            contained
              ? "shadow-[0_0_12px_2px_rgba(229,178,35,0.75)] blur-[0.5px]"
              : "blur-[0.5px]"
          )}
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: contained ? Math.min(0.9, particle.opacity * 2.2) : particle.opacity,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}
    </div>
  );
}