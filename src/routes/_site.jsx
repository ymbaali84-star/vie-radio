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
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-4 sm:px-6 sm:pb-16">
        <Outlet />
      </main>
      <footer className="border-t border-border bg-card py-8 text-center text-xs text-muted-foreground">
        <BrandLogo
          className="mx-auto mb-3 h-14 w-[67px] shadow-sm ring-1 ring-border"
          rounded="rounded-2xl"
        />
        <p className="font-display text-sm font-semibold text-foreground">VIE RADIO · 97.1 FM</p>
        <p className="mt-1">La radio qui donne la vie — Abidjan, Côte d'Ivoire</p>
      </footer>
    </div>
  );
}