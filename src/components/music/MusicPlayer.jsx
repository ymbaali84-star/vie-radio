import { useEffect, useRef, useState } from "react";
import { Loader2, Music2, Pause, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { youtubeId } from "@/lib/youtube";

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
};

/** Catalogue musical de la station : un appui sur un titre lance la lecture du clip YouTube. */
export default function MusicPlayer() {
  const { playing: radioPlaying, stop: stopRadio } = usePlayer();
  const holderRef = useRef(null);
  const playerRef = useRef(null);
  const [tracks, setTracks] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [apiReady, setApiReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const current = activeIndex >= 0 ? tracks?.[activeIndex] : null;
  const currentVideoId = youtubeId(current?.youtube_url);

  useEffect(() => {
    base44.entities.Musique.filter({ active: true }, { sort: "sort_order", limit: 40 })
      .then((page) => setTracks(page?.items || []))
      .catch(() => setTracks([]));
  }, []);

  // Lecteur YouTube : le script officiel est chargé une seule fois.
  useEffect(() => {
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      setApiReady(true);
    };
    if (!document.getElementById("youtube-iframe-api")) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!apiReady || !currentVideoId || !holderRef.current) return;
    if (!playerRef.current) {
      playerRef.current = new window.YT.Player(holderRef.current, {
        width: "100%",
        height: "100%",
        videoId: currentVideoId,
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: (event) => event.target.playVideo(),
          onStateChange: (event) => setIsPlaying(event.data === window.YT.PlayerState.PLAYING),
        },
      });
      return;
    }
    playerRef.current.loadVideoById(currentVideoId);
  }, [apiReady, currentVideoId]);

  useEffect(
    () => () => {
      playerRef.current?.destroy?.();
      playerRef.current = null;
    },
    []
  );

  // Progression du titre en cours.
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player?.getCurrentTime) return;
      setProgress(player.getCurrentTime() || 0);
      setDuration(player.getDuration() || 0);
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Le direct reprend la main : la musique s'arrête pour éviter deux sons à la fois.
  useEffect(() => {
    const onRadioStart = () => playerRef.current?.pauseVideo?.();
    window.addEventListener("vr:radio-start", onRadioStart);
    return () => window.removeEventListener("vr:radio-start", onRadioStart);
  }, []);

  const select = (index) => {
    const track = tracks[index];
    if (!youtubeId(track?.youtube_url)) return;
    if (radioPlaying) stopRadio();
    if (index === activeIndex) {
      if (isPlaying) playerRef.current?.pauseVideo?.();
      else playerRef.current?.playVideo?.();
      return;
    }
    setProgress(0);
    setDuration(0);
    setActiveIndex(index);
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

      {currentVideoId && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-black">
          <div className="aspect-video w-full">
            <div ref={holderRef} className="h-full w-full" />
          </div>
        </div>
      )}

      <ul className="mt-2 divide-y divide-border/70">
        {tracks.map((track, index) => {
          const active = index === activeIndex;
          const playable = Boolean(youtubeId(track.youtube_url));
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