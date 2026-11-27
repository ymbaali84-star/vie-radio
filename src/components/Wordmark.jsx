import { cn } from "@/lib/utils";
import { STATION } from "@/lib/brand";

export default function Wordmark({ className, compact = false }) {
  return (
    <div className={cn("flex items-baseline gap-1.5 leading-none", className)}>
      <span className="font-display text-[1.35em] font-semibold italic text-brand-red">
        Vie
      </span>
      <span className="font-display text-[1.35em] font-semibold uppercase tracking-[0.16em] text-brand-forest">
        Radi
      </span>
      <span className="font-display text-[1.35em] font-semibold uppercase tracking-[0.16em] text-brand-gold">
        O
      </span>
      {!compact && (
        <span className="ml-1 self-center rounded-full border border-brand-gold/50 px-2 py-0.5 text-[0.55em] font-semibold uppercase tracking-[0.18em] text-brand-gold">
          {STATION.frequency}
        </span>
      )}
    </div>
  );
}