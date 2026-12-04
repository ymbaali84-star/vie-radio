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

export default function ShowSlide({ show, index = 0 }) {
  return (
    <Link
      to="/lecteur"
      className="group block rounded-[22px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-pink"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-muted shadow-[0_18px_32px_-26px_rgba(24,26,48,0.9)] ring-1 ring-border">
        {show.image_url ? (
          <Image
            src={show.image_url}
            alt={show.title}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
            fittingType="fill"
          />
        ) : (
          <div
            className={`grid h-full w-full place-items-center bg-gradient-to-br ${TINTS[index % TINTS.length]}`}
          >
            <span className="font-display text-3xl font-bold text-brand-ink/90">{initials(show.title)}</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-4">
          <span className="inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
            {show.start_time}
            {show.end_time ? ` – ${show.end_time}` : ""}
          </span>
          <p className="mt-1.5 truncate text-[15px] font-bold leading-tight text-white">{show.title}</p>
          {show.host ? <p className="truncate text-xs text-white/75">{show.host}</p> : null}
        </div>
      </div>
    </Link>
  );
}