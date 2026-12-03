import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { CalendarDays, Heart, Home, MessageSquare, Radio, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { APP_NAME, NAV_ITEMS, STATION } from "@/lib/brand";
import BrandLogo from "@/components/BrandLogo";
import BackButton from "@/components/BackButton";
import SiteMenu from "@/components/SiteMenu";
import ThemeToggle from "@/components/ThemeToggle";

const ICONS = {
  "/": Home,
  "/programmes": CalendarDays,
  "/dedicaces": MessageSquare,
  "/soutenir": Heart,
};

// Only the home screen shows the brand alone; every other page gets the back button.
const ROOT_PATHS = ["/"];

const isTabPath = (item, pathname) =>
  item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);

function NavItem({ item, active, onSelect }) {
  const Icon = ICONS[item.to];
  return (
    <Link
      to={item.to}
      onClick={onSelect}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      className="flex min-h-11 flex-1 flex-col items-center justify-center gap-1 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
    >
      <Icon className={cn("h-[18px] w-[18px]", active ? "text-brand-pink" : "text-muted-foreground")} />
      <span
        className={cn(
          "text-[12px] font-semibold tracking-[0.01em]",
          active ? "text-brand-pink" : "text-muted-foreground"
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

export default function SiteNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  // The URL can change between the server render and hydration (preview restore,
  // deep-link reload). Rendering the location-dependent chrome only once mounted
  // keeps the first client render identical to the server HTML.
  const [mounted, setMounted] = useState(false);
  const lastPaths = useRef({});

  useEffect(() => {
    setMounted(true);
  }, []);

  // Remember where the listener left each tab, so re-selecting it resumes that page.
  useEffect(() => {
    const tab = NAV_ITEMS.find((item) => isTabPath(item, pathname));
    if (tab) lastPaths.current[tab.to] = pathname;
  }, [pathname]);

  const selectTab = (item) => (event) => {
    event.preventDefault();
    if (isTabPath(item, pathname)) {
      navigate({ to: item.to });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigate({ to: lastPaths.current[item.to] || item.to });
  };

  const showBack = mounted && !ROOT_PATHS.includes(pathname);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {showBack && <BackButton />}
            <Link to="/" aria-label={`${APP_NAME} — accueil`} className="flex items-center">
              <BrandLogo className="h-9 w-[43px] ring-1 ring-border" rounded="rounded-[10px]" />
            </Link>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  mounted && pathname === item.to
                    ? "bg-card text-brand-pink shadow-sm ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground"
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
              className="hidden text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-brand-pink sm:block"
            >
              vieradio.com
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="grid h-11 w-11 place-items-center rounded-full bg-card text-foreground/70 shadow-sm ring-1 ring-border transition-colors hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
            >
              <User className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <SiteMenu open={menuOpen} onOpenChange={setMenuOpen} />

      <nav className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        <div className="mx-auto max-w-md px-3 pb-[calc(env(safe-area-inset-bottom)+10px)]">
          <div className="flex items-center justify-between rounded-[26px] border border-border bg-card/95 px-2 py-1.5 shadow-[0_-12px_34px_-20px_rgba(24,26,48,0.55)] backdrop-blur-xl">
            <NavItem item={NAV_ITEMS[0]} active={mounted && pathname === NAV_ITEMS[0].to} onSelect={selectTab(NAV_ITEMS[0])} />
            <NavItem item={NAV_ITEMS[1]} active={mounted && pathname === NAV_ITEMS[1].to} onSelect={selectTab(NAV_ITEMS[1])} />

            {/* Rebond continu, sauf lorsque le lecteur est déjà ouvert. */}
            <span className={cn("shrink-0", mounted && pathname !== "/lecteur" && "vr-bounce")}>
              <Link
                to="/lecteur"
                aria-label="Ouvrir le lecteur"
                className="grid h-[52px] w-[52px] -translate-y-4 place-items-center rounded-full vr-grad text-brand-ink shadow-[0_16px_30px_-12px_rgba(201,147,26,0.85)] ring-4 ring-background transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
              >
                <Radio className="h-6 w-6" />
              </Link>
            </span>

            <NavItem item={NAV_ITEMS[2]} active={mounted && pathname === NAV_ITEMS[2].to} onSelect={selectTab(NAV_ITEMS[2])} />
            <NavItem item={NAV_ITEMS[3]} active={mounted && pathname === NAV_ITEMS[3].to} onSelect={selectTab(NAV_ITEMS[3])} />
          </div>
        </div>
      </nav>
    </>
  );
}