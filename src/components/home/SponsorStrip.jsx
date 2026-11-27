import { Image } from "@/components/ui/image";

export default function SponsorStrip({ banner }) {
  if (!banner) return null;

  const content = (
    <div className="flex items-center gap-4">
      {banner.image_url ? (
        <span className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          <Image
            src={banner.image_url}
            alt={banner.title || "Annonceur"}
            className="h-12 w-20"
            fittingType="fill"
          />
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Partenaire
        </span>
        <span className="mt-0.5 block truncate text-sm font-medium text-foreground">
          {banner.title}
        </span>
        {banner.description ? (
          <span className="block truncate text-xs text-muted-foreground">{banner.description}</span>
        ) : null}
      </span>
    </div>
  );

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-3">
      {banner.link_url ? (
        <a href={banner.link_url} target="_blank" rel="noreferrer noopener" className="block">
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
}