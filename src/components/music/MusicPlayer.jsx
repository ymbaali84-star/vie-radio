import { useEffect, useRef, useState } from "react";
import { Loader2, Music2, Pause, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
};

/** Catalogue musical du site officiel, écoutable directement dans l'application. */
export default function MusicPlayer() {
  const { playing: radioPlaying, stop: stopRadio } = usePlayer();
  const audioRef = useRef(null);
  const [tracks, setTracks] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadingTrack, setLoadingTrack] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    base44.entities.Musique.filter({ active: true }, { sort: "sort_order", limit: 40 })
      .then((page) => setTracks(page?.items || []))
      .catch(() => setTracks([]));
  }, []);

  // Le direct reprend la main : la musique s'arrête pour éviter deux sons à la fois.
  useEffect(() => {
    const onRadioStart = () => setIsPlaying(false);
    window.addEventListener("vr:radio-start", onRadioStart);
    return () => window.removeEventListener("vr:radio-start", onRadioStart);
  }, []);

  const current = activeIndex >= 0 ? tracks?.[activeIndex] : null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current?.audio_url) return;
    if (audio.dataset.track !== current.id) {
      audio.dataset.track = current.id;
      audio.src = current.audio_url;
      setProgress(0);
      setDuration(0);
    }
    if (isPlaying) {
      const promise = audio.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          setIsPlaying(false);
          setLoadingTrack(false);
          setError("Ce titre ne peut pas être lu pour le moment.");
        });
      }
    } else {
      audio.pause();
    }
  }, [current, isPlaying]);

  const select = (index) => {
    const track = tracks[index];
    if (!track?.audio_url) return;
    setError("");
    if (radioPlaying) stopRadio();
    if (index === activeIndex) {
      setIsPlaying((wasPlaying) => !wasPlaying);
      return;
    }
    setLoadingTrack(true);
    setActiveIndex(index);
    setIsPlaying(true);
  };

  if (tracks === null) {
    return (
      <section className="flex items-center gap-2 rounded-[22px] bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
        <Loader2 className="h-4 w-4 animate-spin" /> Chargement des musiques…
      </section>
    );
  }

  if (tracks.length === 0) return null;

  return (
    <section className="rounded-[22px] bg-card p-4 ring-1 ring-border vr-rise [animation-delay:0.1s]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-gold/15 text-brand-gold">
            <Music2 className="h-4 w-4" />
          </span>
          <h2 className="font-display text-lg font-semibold">Musiques</h2>
        </div>
        <span className="text-[12px] text-muted-foreground">
          {tracks.length} titre{tracks.length > 1 ? "s" : ""}
        </span>
      </div>

      <audio
        ref={audioRef}
        preload="none"
        className="hidden"
        onPlay={() => setIsPlaying(true)}
        onPlaying={() => setLoadingTrack(false)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setLoadingTrack(false);
          setIsPlaying(false);
          setError("Ce titre ne peut pas être lu pour le moment.");
        }}
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => {
          // Enchaîne sur le titre suivant, comme le lecteur du site.
          const next = tracks.findIndex((item, i) => i > activeIndex && item.audio_url);
          if (next >= 0) {
            setLoadingTrack(true);
            setActiveIndex(next);
            return;
          }
          setIsPlaying(false);
          setProgress(0);
        }}
      />

      <ul className="mt-2 divide-y divide-border/70">
        {tracks.map((track, index) => {
          const active = index === activeIndex;
          const playable = Boolean(track.audio_url);
          return (
            <li key={track.id}>
              <button
                type="button"
                onClick={() => select(index)}
                disabled={!playable}
                aria-label={playable ? `Écouter ${track.title}` : `${track.title}, audio à venir`}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl py-2 text-left"
              >
                <span className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] bg-muted">
                  {track.cover_url && (
                    <Image src={track.cover_url} alt="" className="h-full w-full" fittingType="fill" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[13px] font-semibold",
                      active ? "text-brand-pink" : "text-foreground"
                    )}
                  >
                    {track.title}
                  </span>
                  <span className="block truncate text-[12px] text-muted-foreground">
                    {track.artist || "VIE RADIO"}
                  </span>
                </span>
                {playable ? (
                  <span
                    className={cn(
                      "grid h-11 w-11 shrink-0 place-items-center rounded-full border",
                      active
                        ? "border-transparent bg-brand-gold text-brand-ink"
                        : "border-border text-foreground/70"
                    )}
                  >
                    {active && loadingTrack ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : active && isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </span>
                ) : (
                  <span className="shrink-0 text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                    À venir
                  </span>
                )}
              </button>

              {active && (
                <div className="pb-2 pl-[56px]">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand-gold"
                      style={{ width: `${duration ? (progress / duration) * 100 : 0}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted-foreground">
                    <span>{formatTime(progress)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
    </section>
  );
}