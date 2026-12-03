import { useState } from "react";
import { Link } from "@tanstack/react-router";
import ShowCard from "@/components/home/ShowCard";

// Une rangée qui défile seule de droite à gauche ; elle s'arrête tant que le
// pointeur ou le doigt reste sur la rangée, puis repart.
export default function OnAirSection({ title, shows, loading, emptyLabel }) {
  const [paused, setPaused] = useState(false);
  const scrolling = shows ? shows.length > 1 : false;
  const track = scrolling ? [...shows, ...shows] : shows || [];
  const duration = Math.max(14, (shows?.length || 0) * 5);

  const hold = (value) => () => setPaused(value);

  return (
    <section className="vr-rise [animation-delay:0.2s]">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="font-display text-[19px] font-bold tracking-[-0.01em] text-foreground">{title}</h2>
        <Link
          to="/programmes"
          className="text-xs font-semibold text-brand-pink transition-colors hover:underline"
        >
          Tout voir
        </Link>
      </div>

      {loading ? (
        <div className="flex overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-[140px] shrink-0 pr-3 sm:w-[160px]">
              <div className="aspect-square animate-pulse rounded-[20px] bg-muted" />
            </div>
          ))}
        </div>
      ) : shows.length === 0 ? (
        <p className="rounded-[20px] bg-card px-4 py-6 text-center text-[13px] text-muted-foreground ring-1 ring-border">
          {emptyLabel}
        </p>
      ) : (
        <div
          className="overflow-hidden"
          onPointerEnter={hold(true)}
          onPointerLeave={hold(false)}
          onPointerDown={hold(true)}
          onPointerUp={hold(false)}
          onPointerCancel={hold(false)}
        >
          <div
            className={scrolling ? "vr-marquee flex w-max" : "flex w-max"}
            style={
              scrolling
                ? {
                    animationDuration: `${duration}s`,
                    animationPlayState: paused ? "paused" : "running",
                  }
                : undefined
            }
          >
            {track.map((show, index) => (
              <div
                key={`${show.id}-${index}`}
                className="w-[140px] shrink-0 pr-3 sm:w-[160px]"
                aria-hidden={index >= shows.length ? "true" : undefined}
              >
                <ShowCard show={show} index={index % shows.length} />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}