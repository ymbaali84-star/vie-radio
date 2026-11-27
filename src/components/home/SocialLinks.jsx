import { Instagram, Facebook, Youtube, Music2 } from "lucide-react";
import { STATION } from "@/lib/brand";

const SOCIALS = [
  { label: "Facebook", href: STATION.site, Icon: Facebook },
  { label: "TikTok", href: STATION.site, Icon: Music2 },
  { label: "YouTube", href: STATION.site, Icon: Youtube },
  { label: "Instagram", href: STATION.site, Icon: Instagram },
];

export default function SocialLinks({ links }) {
  const items = SOCIALS.map((s) => ({
    ...s,
    href: links?.[s.label.toLowerCase()] || s.href,
  }));

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4">
      <div>
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          Suivez VIE RADIO
        </p>
        <p className="mt-1 text-sm text-foreground">Retrouvez-nous sur nos réseaux</p>
      </div>
      <div className="flex items-center gap-2">
        {items.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={label}
            className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground/70 transition-colors hover:border-brand-gold hover:text-brand-gold"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </div>
    </div>
  );
}