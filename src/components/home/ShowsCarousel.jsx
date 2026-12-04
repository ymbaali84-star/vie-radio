import { useCallback, useEffect, useRef, useState } from "react";
import ShowSlide from "@/components/home/ShowSlide";
import { cn } from "@/lib/utils";

const DELAY = 5000;
const RESUME_DELAY = 8000;

/**
 * Diaporama des programmes : une émission à la fois, défilement automatique
 * toutes les 5 s, balayage manuel au doigt et pastilles de navigation.
 */
export default function ShowsCarousel({ shows }) {
  const trackRef = useRef(null);
  const resumeRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index) => {
    const track = trackRef.current;
    const item = track?.children?.[index];
    if (!item) return;
    track.scrollTo({ left: item.offsetLeft - track.offsetLeft, behavior: "smooth" });
    setActive(index);
  }, []);

  // La pastille active suit la carte la plus visible pendant le défilement.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const center = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        let bestDistance = Infinity;
        Array.from(track.children).forEach((child, index) => {
          const childCenter = child.offsetLeft - track.offsetLeft + child.clientWidth / 2;
          const distance = Math.abs(childCenter - center);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        });
        setActive(best);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (paused || shows.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => goTo((active + 1) % shows.length), DELAY);
    return () => window.clearInterval(id);
  }, [active, paused, shows.length, goTo]);

  const pause = useCallback(() => {
    setPaused(true);
    window.clearTimeout(resumeRef.current);
    resumeRef.current = window.setTimeout(() => setPaused(false), RESUME_DELAY);
  }, []);

  useEffect(() => () => window.clearTimeout(resumeRef.current), []);

  return (
    <div>
      <div
        ref={trackRef}
        onPointerDown={pause}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="vr-scrollbar-none -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1"
      >
        {shows.map((show, index) => (
          <div key={show.id} className="w-full shrink-0 snap-center">
            <ShowSlide show={show} index={index} />
          </div>
        ))}
      </div>

      {shows.length > 1 && (
        <div className="mt-2 flex items-center justify-center">
          {shows.map((show, index) => (
            <button
              key={show.id}
              type="button"
              onClick={() => {
                goTo(index);
                pause();
              }}
              aria-label={`Programme ${index + 1} sur ${shows.length}`}
              aria-current={index === active}
              className="grid h-11 min-w-6 place-items-center px-1"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === active ? "w-5 bg-primary" : "w-1.5 bg-muted-foreground/40"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}