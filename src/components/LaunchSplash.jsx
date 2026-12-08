import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SPLASH_LOGO_URL, STATION } from "@/lib/brand";

// Durée minimale d'affichage, délai maximal d'attente du logo, puis fondu.
const MIN_MS = 1800;
const MAX_MS = 3200;
const FADE_MS = 600;

/**
 * Écran de lancement : le logo animé de la station s'affiche au démarrage de
 * l'application, puis s'efface pour laisser place au direct.
 */
export default function LaunchSplash() {
  const imgRef = useRef(null);
  const [logoReady, setLogoReady] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete) setLogoReady(true);
    const minTimer = window.setTimeout(() => setMinElapsed(true), MIN_MS);
    const maxTimer = window.setTimeout(() => setLogoReady(true), MAX_MS);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (!logoReady || !minElapsed) return undefined;
    setFading(true);
    const timer = window.setTimeout(() => setGone(true), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [logoReady, minElapsed]);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-white transition-opacity ease-out",
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      )}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <img
        ref={imgRef}
        src={SPLASH_LOGO_URL}
        alt=""
        width={600}
        height={600}
        onLoad={() => setLogoReady(true)}
        className="h-[210px] w-[210px] object-contain sm:h-[250px] sm:w-[250px]"
      />
      <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.35em] text-brand-forest">
        {STATION.slogan}
      </p>
      <span className="mt-1 h-[3px] w-16 rounded-full bg-brand-gold vr-soft" />
    </div>
  );
}