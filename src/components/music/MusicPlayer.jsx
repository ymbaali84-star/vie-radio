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

/** Catalogue musical de la station : un appui sur un titre lance le MP3. */
export default function MusicPlayer() {
  const { playing: radioPlaying, stop: stopRadio } = usePlayer();
  const audioRef = useRef(null);
  const tracksRef = useRef([]);
  const activeIndexRef = useRef(-1);
  const [tracks, setTracks] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    base44.entities.Musique.filter({ active: true }, { sort: "sort_order", limit: 40 })
      .then((page) => {
        const items = page?.items || [];
        tracksRef.current = items;
        setTracks(items);
      })
      .catch(() => setTracks([]));
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;

    const onTime = () => {
      setProgress(audio.currentTime || 0);
      setDuration(audio.duration || 0);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      const list = tracksRef.current;
      const next = list.findIndex((track, index) => index > activeIndexRef.current && track.audio_url);
      if (next === -1) return;
      activeIndexRef.current = next;
      setActiveIndex(next);
      audio.src = list[next].audio_url;
      audio.play().catch(() => {});
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onTime);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onTime);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Le direct reprend la main : la musique s'arrête pour éviter deux sons à la fois.
  useEffect(() => {
    const onRadioStart = () => audioRef.current?.pause();
    window.addEventListener("vr:radio-start", onRadioStart);
    return () => window.removeEventListener("vr:radio-start", onRadioStart);
  }, []);

  const select = (index) => {
    const track = tracks?.[index];
    const audio = audioRef.current;
    if (!track?.audio_url || !audio) return;
    if (radioPlaying) stopRadio();
    if (index === activeIndex) {
      if (isPlaying) audio.pause();
      else audio.play().catch(() => setIsPlaying(false));
      return;
    }
    setProgress(0);
    setDuration(0);
    setActiveIndex(index);
    audio.src = track.audio_url;
    audio.play().catch(() => setIsPlaying(false));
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
                    {active && isPlaying ? (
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
    </section>
  );
}