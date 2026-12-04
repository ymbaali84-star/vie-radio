import { Headphones } from "lucide-react";
import { cn } from "@/lib/utils";

// Hauteurs en cloche : courtes aux extrémités, hautes près du casque.
const BARS = [8, 13, 19, 26, 34, 40, 34, 26, 19, 13, 8];

function Bars({ active, mirror }) {
  const heights = mirror ? [...BARS].reverse() : BARS;

  return (
    <div className="flex h-11 items-center gap-[4px]">
      {heights.map((height, index) => (
        <i
          key={index}
          className={cn(
            "w-[4px] rounded-full bg-gradient-to-t from-brand-gold to-brand-dove",
            active ? "vr-wave" : "opacity-30"
          )}
          style={{ height: `${height}px`, animationDelay: `${(index % 5) * 0.12}s` }}
        />
      ))}
    </div>
  );
}

/** Onde du direct : barres symétriques autour d'un casque audio. */
export default function HeadphoneWave({ playing, elapsed }) {
  return (
    <div className="mt-5 vr-rise [animation-delay:0.2s]">
      <div className="mx-auto flex h-12 w-full max-w-[300px] items-center justify-center gap-2" aria-hidden="true">
        <Bars active={playing} />
        <span
          className={cn(
            "grid place-items-center transition-colors",
            playing ? "text-brand-gold vr-pulse" : "text-brand-gold/45"
          )}
        >
          <Headphones className="h-7 w-7" strokeWidth={1.7} />
        </span>
        <Bars active={playing} mirror />
      </div>
    </div>
  );
}