import { STATION } from "@/lib/brand";

export default function PlayerMeta({ title, host, track }) {
  const songTitle = track?.title || "";
  const artist = track?.artist || "";
  const album = track?.album || "";
  const hasSong = Boolean(songTitle);

  return (
    <div className="mt-6 text-center vr-rise [animation-delay:0.15s]">
      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand-pink [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-red vr-dot" />
        En direct · {STATION.frequency}
      </p>

      <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.02em] text-foreground [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
        {hasSong ? songTitle : title}
      </h1>

      {hasSong && artist &&
      <p className="mt-1 text-[15px] font-semibold leading-snug text-brand-pink [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{artist}</p>
      }

      {hasSong && album &&
      <p className="mt-1 text-[12px] uppercase tracking-[0.12em] text-muted-foreground">{album}</p>
      }

      <p className="mt-1.5 text-[13px] text-muted-foreground">{hasSong ? title : host}</p>
    </div>);

}