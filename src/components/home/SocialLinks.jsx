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
    <div className="flex items-center justify-between gap-3 rounded-[18px] border border-night-500 bg-night-800 px-[18px] py-4">
      <div>
        <span className="block text-[0.6rem] font-bold uppercase tracking-[0.22em] text-cream/45">
          Suivez VIE RADIO
        </span>
        <p className="mt-1 max-w-[130px] text-[13px] leading-snug text-cream/75">
          Retrouvez-nous sur nos réseaux
        </p>
      </div>
      <div className="flex items-center gap-[7px]">
        {items.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={label}
            className="grid h-[38px] w-[38px] place-items-center rounded-full border border-night-300 text-cream/70 transition-colors duration-200 hover:border-brand-gold hover:text-brand-dove focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </div>
    </div>
  );
}