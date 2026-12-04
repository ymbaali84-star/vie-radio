import { Headphones } from "lucide-react";
import { cn } from "@/lib/utils";

// Hauteurs en cloche : courtes aux extrémités, hautes près du casque.
const BARS = [7, 11, 16, 22, 29, 34, 29, 22, 16, 11, 7];

function Bars({ active, mirror }) {
  const heights = mirror ? [...BARS].reverse() : BARS;

  return (
    <div className="flex h-11 items-center gap-[3px]">
      {heights.map((height, index) => (
        <i
          key={index}
          className={cn(
            "w-[3px] rounded-full bg-gradient-to-t from-brand-gold to-brand-dove",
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
      <div className="flex h-12 items-center justify-center gap-2.5" aria-hidden="true">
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
      <div className="mt-1 flex items-center justify-between px-1 text-xs font-medium text-muted-foreground">
        <span className="tabular-nums">{elapsed}</span>
        <span className="font-semibold text-brand-pink [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
          Direct
        </span>
      </div>
    </div>
  );
}