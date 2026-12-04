import { Link } from "@tanstack/react-router";
import ShowCard from "@/components/home/ShowCard";
import ShowsCarousel from "@/components/home/ShowsCarousel";

export default function OnAirSection({ title, shows, loading, emptyLabel, variant = "carousel" }) {
  return (
    <section className="vr-rise [animation-delay:0.2s]">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-[19px] font-bold tracking-[-0.01em] text-foreground [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{title}</h2>
        <Link
          to="/programmes"
          className="text-xs font-semibold text-brand-pink transition-colors hover:underline">
          
          Tout voir
        </Link>
      </div>

      {loading ?
      <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) =>
        <div key={i} className="aspect-square animate-pulse rounded-[20px] bg-muted" />
        )}
        </div> :
      shows.length === 0 ?
      <p className="rounded-[20px] bg-card px-4 py-6 text-center text-[13px] text-muted-foreground ring-1 ring-border">
          {emptyLabel}
        </p> :

      variant === "carousel" ?
      <ShowsCarousel shows={shows} /> :

      <div className="grid grid-cols-3 gap-3">
          {shows.map((show, index) =>
        <ShowCard key={show.id} show={show} index={index} />
        )}
        </div>
      }
    </section>);

}