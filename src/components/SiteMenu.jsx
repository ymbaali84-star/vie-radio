import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube, Music2, ShieldCheck, LogIn, Heart } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { usePlayer } from "@/components/player/PlayerProvider";
import { NAV_ITEMS, STATION } from "@/lib/brand";

const SOCIALS = [
  { label: "Facebook", href: STATION.site, Icon: Facebook },
  { label: "TikTok", href: STATION.site, Icon: Music2 },
  { label: "YouTube", href: STATION.site, Icon: Youtube },
  { label: "Instagram", href: STATION.site, Icon: Instagram },
];

export default function SiteMenu({ open, onOpenChange }) {
  const { nowPlaying } = usePlayer();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[86vw] max-w-sm border-l border-border bg-card">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-2xl text-foreground">VIE RADIO</SheetTitle>
          <p className="text-[11px] uppercase tracking-[0.2em] text-brand-pink">
            {STATION.frequency} · {STATION.slogan}
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => onOpenChange(false)}
              className="block rounded-xl px-3 py-3 text-base font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-brand-pink"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {nowPlaying?.title && (
          <div className="mt-6 rounded-2xl bg-muted p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">À l'antenne</p>
            <p className="mt-1 font-display text-lg text-foreground">{nowPlaying.title}</p>
            {nowPlaying.host && <p className="text-sm text-muted-foreground">{nowPlaying.host}</p>}
          </div>
        )}

        <div className="mt-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Suivez-nous</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="grid aspect-square place-items-center rounded-xl bg-muted text-foreground/60 transition-colors hover:text-brand-pink"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-1 border-t border-border pt-4 text-sm">
          <Link
            to="/soutenir"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted"
          >
            <Heart className="h-4 w-4 text-brand-pink" /> Soutenir la radio
          </Link>
          <Link
            to="/studio"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted"
          >
            <ShieldCheck className="h-4 w-4 text-brand-forest" /> Espace studio
          </Link>
          <Link
            to="/login"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted"
          >
            <LogIn className="h-4 w-4 text-muted-foreground" /> Connexion équipe
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}