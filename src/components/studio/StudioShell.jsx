import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, LogOut, Radio, Inbox, Settings2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { LOGO_URL } from "@/lib/brand";
import { Image } from "@/components/ui/image";

const LINKS = [
  { to: "/studio", label: "Dédicaces", Icon: Inbox },
  { to: "/admin", label: "Administration", Icon: Settings2 },
];

export default function StudioShell({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-cream">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 overflow-hidden rounded-full ring-1 ring-brand-gold/40">
              <Image src={LOGO_URL} alt="VIE RADIO" className="h-9 w-9" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold">VIE RADIO · Studio</p>
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-cream/45">
                Espace équipe
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden max-w-[160px] truncate text-xs text-cream/50 sm:block">
              {user?.full_name || user?.email}
            </span>
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-cream/70 transition-colors hover:text-brand-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Site
            </Link>
            <button
              type="button"
              onClick={logout}
              aria-label="Se déconnecter"
              className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-cream/70 transition-colors hover:text-brand-red"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-6xl gap-1 px-4 pb-2 sm:px-6">
          {LINKS.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
                pathname.startsWith(to)
                  ? "bg-white/10 text-brand-gold"
                  : "text-cream/50 hover:text-cream"
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </Link>
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}

export function StudioDenied() {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-8 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-muted">
        <Radio className="h-6 w-6 text-brand-red" />
      </span>
      <h2 className="mt-4 font-display text-xl font-semibold">Accès réservé à l'équipe</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Votre compte n'a pas les droits du studio. Demandez à l'administrateur de VIE RADIO de vous
        donner le rôle administrateur.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
      >
        Retour à l'application
      </Link>
    </div>
  );
}