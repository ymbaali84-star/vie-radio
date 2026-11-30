import { useEffect, useState } from "react";
import { getNowPlayingTrack } from "@/lib/server-fns";

const POLL_MS = 20000;

/**
 * Titre diffusé + pochette, rafraîchis toutes les 20 secondes.
 * La pochette est mise en cache côté serveur : elle n'est recherchée qu'une
 * fois par morceau, et la réponse précédente reste affichée en cas d'échec.
 */
export default function useNowPlayingTrack() {
  const [track, setTrack] = useState(null);

  useEffect(() => {
    let alive = true;
    let timer = null;

    const load = () => {
      getNowPlayingTrack()
        .then((data) => {
          if (alive && data) setTrack(data);
        })
        .catch(() => {
          /* on garde le morceau déjà affiché */
        })
        .finally(() => {
          if (alive) timer = window.setTimeout(load, POLL_MS);
        });
    };

    load();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  return track;
}