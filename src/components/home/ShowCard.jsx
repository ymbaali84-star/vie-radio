import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

const TINTS = [
  "from-[#E5B223] to-[#F2CE63]",
  "from-[#C9931A] to-[#E5B223]",
  "from-[#A9760A] to-[#E5B223]",
];

function initials(title) {
  return (title || "VR")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ShowCard({ show, index = 0 }) {
  return (
    <Link
      to="/programmes/$showId"
      params={{ showId: show.id }}
      className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-pink"
    >
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-muted shadow-[0_18px_32px_-26px_rgba(24,26,48,0.9)] vr-hover">
        {show.image_url ? (
          <Image
            src={show.image_url}
            alt={show.title}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
            fittingType="fill"
          />
        ) : (
          <div
            className={`grid h-full w-full place-items-center bg-gradient-to-br ${TINTS[index % TINTS.length]}`}
          >
            <span className="font-display text-xl font-bold text-brand-ink/90">{initials(show.title)}</span>
          </div>
        )}
        <span className="absolute inset-x-1.5 bottom-1.5 truncate rounded-full bg-black/45 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur">
          {show.start_time}
        </span>
      </div>
      <p className="mt-2 truncate text-[13px] font-semibold leading-tight text-foreground">{show.title}</p>
      {show.host ? <p className="truncate text-xs text-muted-foreground">{show.host}</p> : null}
    </Link>
  );
}