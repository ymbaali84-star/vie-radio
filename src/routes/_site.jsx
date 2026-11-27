import { createFileRoute, Outlet } from "@tanstack/react-router";
import SiteNav from "@/components/SiteNav";
import BrandLogo from "@/components/BrandLogo";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16">
        <Outlet />
      </main>
      <footer className="relative border-t border-white/10 bg-night-950 py-8 text-center text-xs text-cream/50">
        <BrandLogo className="mx-auto mb-4 h-16 w-[76px] shadow-sm ring-1 ring-brand-gold/30" rounded="rounded-2xl" />
        <p className="font-display text-sm text-cream">VIE RADIO · 97.1 FM</p>
        <p className="mt-1">La radio qui donne la vie — Abidjan, Côte d'Ivoire</p>
      </footer>
    </div>
  );
}