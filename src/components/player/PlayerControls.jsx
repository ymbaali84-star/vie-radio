import { Link } from "@tanstack/react-router";
import { ExternalLink, ListMusic, Loader2, MessageSquare, Pause, Play, RotateCcw } from "lucide-react";
import { STATION } from "@/lib/brand";

const sideButton =
  "grid h-11 w-11 place-items-center rounded-full bg-card text-foreground/70 ring-1 ring-border shadow-[0_10px_22px_-16px_rgba(24,26,48,0.9)] transition-colors hover:bg-muted hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink";

export default function PlayerControls({ playing, buffering, onToggle, onRestart }) {
  return (
    <>
      <div className="mt-6 flex items-center justify-center gap-9 vr-rise [animation-delay:0.25s]">
        <button type="button" onClick={onRestart} aria-label="Relancer le direct" className={sideButton}>
          <RotateCcw className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? "Mettre en pause" : "Écouter le direct"}
          className="grid h-[74px] w-[74px] place-items-center rounded-full vr-grad text-brand-ink shadow-[0_22px_44px_-18px_rgba(201,147,26,0.9)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand-pink"
        >
          {buffering && !playing ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : playing ? (
            <Pause className="h-6 w-6" fill="currentColor" />
          ) : (
            <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
          )}
        </button>

        <Link to="/dedicaces" aria-label="Envoyer une dédicace" className={sideButton}>
          <MessageSquare className="h-5 w-5" />
        </Link>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3 vr-rise [animation-delay:0.3s]">
        <Link to="/programmes" aria-label="Grille des programmes" className={sideButton}>
          <ListMusic className="h-[18px] w-[18px]" />
        </Link>
        <Link to="/soutenir" aria-label="Soutenir la radio" className={sideButton}>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em]">Don</span>
        </Link>
        <a
          href={STATION.site}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Site vieradio.com"
          className={sideButton}
        >
          <ExternalLink className="h-[18px] w-[18px]" />
        </a>
      </div>
    </>
  );
}