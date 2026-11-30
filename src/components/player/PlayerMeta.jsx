import { Music2 } from "lucide-react";
import { STATION } from "@/lib/brand";

export default function PlayerMeta({ title, host, track }) {
  return (
    <div className="mt-6 text-center vr-rise [animation-delay:0.15s]">
      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand-pink">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-red vr-dot" />
        En direct · {STATION.frequency}
      </p>
      <h1 className="mt-2 font-display text-[26px] font-bold leading-tight tracking-[-0.02em] text-foreground">
        {title}
      </h1>
      <p className="mt-1 text-[13px] text-muted-foreground">{host}</p>

      {track?.title && (
        <p className="mx-auto mt-3 flex max-w-[280px] items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-[12px] leading-tight">
          <Music2 className="h-3.5 w-3.5 shrink-0 text-brand-pink" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">{track.title}</span>
          {track.artist && (
            <span className="truncate text-muted-foreground">· {track.artist}</span>
          )}
        </p>
      )}
    </div>
  );
}