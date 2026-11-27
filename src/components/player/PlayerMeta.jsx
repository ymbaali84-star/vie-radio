import { STATION } from "@/lib/brand";

export default function PlayerMeta({ title, host }) {
  return (
    <div className="mt-6 text-center vr-rise [animation-delay:0.15s]">
      <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-pink">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-red vr-dot" />
        En direct · {STATION.frequency}
      </p>
      <h1 className="mt-2 font-display text-[26px] font-bold leading-tight tracking-[-0.02em] text-foreground">
        {title}
      </h1>
      <p className="mt-1 text-[13px] text-muted-foreground">{host}</p>
    </div>
  );
}