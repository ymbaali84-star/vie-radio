import { Link, useLocation } from "@tanstack/react-router";
import { Radio, CalendarDays, MessageSquare, Heart, Menu } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, STATION } from "@/lib/brand";
import BrandLogo from "@/components/BrandLogo";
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
          <Link to="/" aria-label="VIE RADIO — accueil" className="flex items-center">
            <BrandLogo className="h-11 w-[52px] ring-1 ring-brand-gold/30 sm:h-12 sm:w-[57px]" />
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

      <nav className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="flex items-center gap-1 rounded-full border border-night-400 bg-night-700/95 p-2.5 text-cream shadow-[0_20px_40px_-20px_#000] backdrop-blur-xl">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.to];
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-label={item.label}
                className={cn(
                  "grid h-[46px] w-[46px] place-items-center rounded-full transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove",
                  active ? "bg-brand-red text-white" : "text-cream/50 hover:text-brand-dove"
                )}
              >
                <Icon className="h-5 w-5" />
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}