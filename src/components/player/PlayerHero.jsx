import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { STATION } from "@/lib/brand";
import { base44 } from "@/api/base44Client";
import { showOnAir } from "@/lib/schedule";
import { usePlayer } from "@/components/player/PlayerProvider";
import PlayerTopBar from "@/components/player/PlayerTopBar";
import PlayerRing from "@/components/player/PlayerRing";
import PlayerMeta from "@/components/player/PlayerMeta";
import PlayerWave from "@/components/player/PlayerWave";
import HeadphoneWave from "@/components/home/HeadphoneWave";
import PlayerControls from "@/components/player/PlayerControls";
import useNowPlayingTrack from "@/hooks/useNowPlayingTrack";

function formatElapsed(total) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function PlayerHero({ wave = "bars" }) {
  const { playing, buffering, error, toggle, start, nowPlaying, setNowPlaying, configured } = usePlayer();
  const [elapsed, setElapsed] = useState(0);
  const track = useNowPlayingTrack();

  useEffect(() => {
    base44.entities.Show.list()
      .then((rows) => {
        const current = showOnAir(rows || []);
        setNowPlaying(
          current ? { title: current.title, host: current.host, image: current.image_url } : null
        );
      })
      .catch(() => setNowPlaying(null));
  }, [setNowPlaying]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  const title = nowPlaying?.title || "VIE RADIO en direct";
  const host = nowPlaying?.host ? `Avec ${nowPlaying.host}` : STATION.slogan;

  const status = !configured
    ? "Le flux en direct n'est pas encore configuré."
    : error === "reconnecting"
      ? "Connexion interrompue — reconnexion automatique…"
      : buffering
        ? "Connexion au direct…"
        : null;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${STATION.name} ${STATION.frequency}`,
          text: "Écoutez VIE RADIO en direct",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Lien copié");
      }
    } catch {
      /* partage annulé */
    }
  };

  return (
    <div className="flex flex-col">
      <PlayerTopBar onShare={share} />
      <PlayerRing
        title={title}
        image={track?.artwork || nowPlaying?.image}
        alt={track?.label ? `${track.label} — ${STATION.name}` : undefined}
      />
      <PlayerMeta title={title} host={host} track={track?.title ? track : null} />
      {wave === "headphones" ? (
        <HeadphoneWave playing={playing} elapsed={formatElapsed(elapsed)} />
      ) : (
        <PlayerWave playing={playing} elapsed={formatElapsed(elapsed)} />
      )}
      <PlayerControls
        playing={playing}
        buffering={buffering}
        onToggle={toggle}
        onRestart={() => start()}
      />

      {status && (
        <p
          className={cn(
            "mt-4 text-center text-xs leading-relaxed",
            error === "reconnecting" ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {status}
        </p>
      )}
    </div>
  );
}