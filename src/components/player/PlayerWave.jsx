import { cn } from "@/lib/utils";

const WAVE = [16, 28, 40, 24, 46, 32, 18, 42, 26, 36, 16, 30, 44, 22, 34];

export default function PlayerWave({ playing, elapsed }) {
  return (
    <div className="mt-5 vr-rise [animation-delay:0.2s]">
      <div className="flex h-12 items-center justify-center gap-[3px]" aria-hidden="true">
        {WAVE.map((height, index) =>
        <i
          key={index}
          className={cn(
            "w-[3px] rounded-full bg-gradient-to-t from-brand-red to-brand-pink",
            playing ? "vr-wave" : "opacity-30"
          )}
          style={{ height: `${height}px`, animationDelay: `${index % 5 * 0.12}s` }} />

        )}
      </div>
      <div className="mt-1 flex items-center justify-between px-1 text-xs font-medium text-muted-foreground">
        <span className="tabular-nums">{elapsed}</span>
        <span className="font-semibold text-brand-pink [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">Direct</span>
      </div>
    </div>);

}