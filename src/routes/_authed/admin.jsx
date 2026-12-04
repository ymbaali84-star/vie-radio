import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { StudioDenied } from "@/components/studio/StudioShell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "Administration — VIE RADIO" }] }),
  component: AdminLayout
});

const TABS = [
{ to: "/admin", label: "Réglages" },
{ to: "/admin/analytique", label: "Statistiques" },
{ to: "/admin/dons", label: "Dons" },
{ to: "/admin/programmes", label: "Programmes" },
{ to: "/admin/musiques", label: "Musiques" },
{ to: "/admin/bannieres", label: "Bannières" },
{ to: "/admin/replays", label: "Replays" },
{ to: "/admin/annonces", label: "Annonces" }];


function AdminLayout() {
  const { user, isLoadingAuth } = useAuth();
  const { pathname } = useLocation();

  if (isLoadingAuth) {
    return (
      <div className="grid h-48 place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-pink" />
      </div>);

  }
  if (user?.role !== "admin") return <StudioDenied />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Panneau d'administration
        </p>
        <h1 className="mt-1 font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-xl">Gestion de My Vie Radio</h1>
      </header>

      <div className="vr-scrollbar-none flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ to, label }) =>
        <Link
          key={to}
          to={to}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]",
            pathname === to ?
            "border-transparent bg-foreground text-background" :
            "border-border bg-card text-muted-foreground hover:text-foreground"
          )}>
          
            {label}
          </Link>
        )}
      </div>

      <Outlet />
    </div>);

}