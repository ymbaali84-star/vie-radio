import { Link, useLocation } from "@tanstack/react-router";
import { Radio, CalendarDays, MessageSquare, Heart, Menu } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, LOGO_URL, STATION } from "@/lib/brand";
import { Image } from "@/components/ui/image";
import Wordmark from "@/components/Wordmark";
import SiteMenu from "@/components/SiteMenu";

const ICONS = {
  "/": Radio,
  "/programmes": CalendarDays,
  "/dedicaces": MessageSquare,
  "/soutenir": Heart,
};

export default function SiteNav() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 text-cream backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-brand-gold/40">
              <Image src={LOGO_URL} alt="Logo VIE RADIO" className="h-10 w-10" fittingType="fill" />
            </span>
            <Wordmark className="text-sm" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  pathname === item.to
                    ? "bg-white/10 text-brand-gold"
                    : "text-cream/70 hover:text-cream"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={STATION.site}
              target="_blank"
              rel="noreferrer noopener"
              className="hidden text-xs uppercase tracking-[0.18em] text-cream/50 transition-colors hover:text-brand-gold sm:block"
            >
              vieradio.com
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-cream/80 transition-colors hover:border-brand-gold/60 hover:text-brand-gold"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <SiteMenu open={menuOpen} onOpenChange={setMenuOpen} />

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/95 pb-[env(safe-area-inset-bottom)] text-cream backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.to];
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 py-2.5 text-[0.65rem] font-medium tracking-wide transition-colors",
                  active ? "text-brand-gold" : "text-cream/55"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-brand-gold")} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}