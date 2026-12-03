import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import SiteNav from "@/components/SiteNav";
import BrandLogo from "@/components/BrandLogo";
import ShowStartNotifier from "@/components/notifications/ShowStartNotifier";
import { APP_NAME } from "@/lib/brand";

export const Route = createFileRoute("/_site")({
  component: SiteLayout
});

function SiteLayout() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen">
      <SiteNav />
      <ShowStartNotifier />
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-4 sm:px-6 sm:pb-16">
        <motion.div
          key={pathname}
          initial={reduceMotion ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}>
          
          <Outlet />
        </motion.div>
      </main>
      <footer className="border-t border-border bg-card py-8 text-center text-xs text-muted-foreground hidden">
        <BrandLogo
          className="mx-auto mb-3 h-14 w-[67px] shadow-sm ring-1 ring-border"
          rounded="rounded-2xl" />
        
        <p className="font-display text-sm font-semibold text-foreground">{APP_NAME} · 97.1 FM</p>
        <p className="mt-1">La radio qui donne la vie — Abidjan, Côte d'Ivoire</p>
      </footer>
    </div>);

}