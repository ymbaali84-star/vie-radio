import { Image } from "@/components/ui/image";

const FALLBACK_IMAGE =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/452e0cb695578af0fca3658ec7739080_generated_3d49ad60.jpg";

export default function SponsorStrip({ banner }) {
  if (!banner) return null;

  const content = (
    <div className="flex items-center gap-3.5">
      <span className="h-12 w-16 shrink-0 overflow-hidden rounded-[10px] bg-night-600">
        <Image
          src={banner.image_url || FALLBACK_IMAGE}
          alt={banner.title || "Annonceur"}
          className="h-12 w-16"
          fittingType="fill"
        />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.55rem] font-bold uppercase tracking-[0.24em] text-cream/45">
          Partenaire
        </span>
        <span className="mt-1 block truncate text-sm font-medium text-cream">{banner.title}</span>
        {banner.description ? (
          <span className="block truncate text-xs text-cream/55">{banner.description}</span>
        ) : null}
      </span>
    </div>
  );

  return (
    <div className="rounded-[18px] border border-dashed border-night-300 bg-night-800/60 px-3.5 py-3">
      {banner.link_url ? (
        <a
          href={banner.link_url}
          target="_blank"
          rel="noreferrer noopener"
          className="block rounded-[14px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
        >
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
}