import { Image } from "@/components/ui/image";

const FALLBACK_IMAGE =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/452e0cb695578af0fca3658ec7739080_generated_3d49ad60.jpg";

export default function SponsorStrip({ banner }) {
  if (!banner) return null;

  const content = (
    <div className="flex items-center gap-3.5">
      <span className="h-12 w-16 shrink-0 overflow-hidden rounded-[12px] bg-muted">
        <Image
          src={banner.image_url || FALLBACK_IMAGE}
          alt={banner.title || "Annonceur"}
          className="h-12 w-16"
          fittingType="fill"
        />
      </span>
      <span className="min-w-0">
        <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Partenaire
        </span>
        <span className="mt-0.5 block truncate text-[13px] font-semibold text-foreground">
          {banner.title}
        </span>
        {banner.description ? (
          <span className="block truncate text-[11px] text-muted-foreground">{banner.description}</span>
        ) : null}
      </span>
    </div>
  );

  return (
    <div className="rounded-[22px] bg-card p-3.5 ring-1 ring-border vr-rise [animation-delay:0.25s]">
      {banner.link_url ? (
        <a
          href={banner.link_url}
          target="_blank"
          rel="noreferrer noopener"
          className="block rounded-[16px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
        >
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
}