import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";

export default function OnAirList({ today, onAir, loading }) {
  if (loading) {
    return <div className="h-24 animate-pulse rounded-[20px] bg-night-800" />;
  }

  if (!today.length) {
    return (
      <div className="rounded-[18px] border border-night-500 bg-night-800 px-5 py-4 text-[13px] leading-relaxed text-cream/55">
        Aucune émission programmée aujourd'hui. VIE RADIO reste en direct 24h/24.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[20px] border border-night-500 bg-night-800">
      {today.map((show) => (
        <Link
          key={show.id}
          to="/lecteur"
          className="flex items-center justify-between gap-3 border-b border-night-500 px-[18px] py-[15px] transition-colors last:border-0 hover:bg-night-700/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
        >
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-cream">
              <span className="truncate">{show.title}</span>
              {onAir?.id === show.id && (
                <span className="rounded-full bg-brand-red px-2 py-[3px] text-[0.55rem] font-bold uppercase tracking-[0.16em] text-white">
                  Direct
                </span>
              )}
            </p>
            <p className="mt-0.5 truncate text-xs text-cream/55">{show.host}</p>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-night-600 px-3 py-1.5 text-xs font-semibold text-cream/80">
            <Clock className="h-3 w-3" />
            {show.start_time} — {show.end_time}
          </span>
        </Link>
      ))}
    </div>
  );
}