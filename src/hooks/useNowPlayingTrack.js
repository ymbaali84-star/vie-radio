import { useEffect, useState } from "react";
import { getNowPlayingTrack } from "@/lib/server-fns";

const POLL_MS = 30000;

/** Titre diffusé + pochette, rafraîchis toutes les 30 secondes. */
export default function useNowPlayingTrack() {
  const [track, setTrack] = useState(null);

  useEffect(() => {
    let alive = true;

    const load = () => {
      getNowPlayingTrack()
        .then((data) => {
          if (alive && data) setTrack(data);
        })
        .catch(() => {
          if (alive) setTrack(null);
        });
    };

    load();
    const id = window.setInterval(load, POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  return track;
}