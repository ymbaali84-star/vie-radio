import { Instagram, Facebook, Youtube, Music2 } from "lucide-react";
import { STATION } from "@/lib/brand";

const SOCIALS = [
  { label: "Facebook", href: STATION.site, Icon: Facebook },
  { label: "TikTok", href: STATION.site, Icon: Music2 },
  { label: "YouTube", href: STATION.site, Icon: Youtube },
  { label: "Instagram", href: STATION.site, Icon: Instagram },
];

export default function SocialLinks({ links }) {
  const items = SOCIALS.map((social) => ({
    ...social,
    href: links?.[social.label.toLowerCase()] || social.href,
  }));

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-card px-4 py-3.5 ring-1 ring-border vr-rise [animation-delay:0.3s]">
      <div>
        <span className="block text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Suivez VIE RADIO
        </span>
        <p className="mt-0.5 max-w-[120px] text-[13px] leading-snug text-foreground/70">
          Retrouvez-nous sur nos réseaux
        </p>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2">
        {items.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={label}
            className="grid h-11 w-11 place-items-center rounded-full bg-muted text-foreground/60 transition-all hover:-translate-y-0.5 hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </div>
    </div>
  );
}