import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube, Music2, ShieldCheck, User, BellRing, LogIn, Download, Smartphone } from "lucide-react";
import { openInstallDialog } from "@/lib/pwa-install";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/AuthContext";
import { APP_NAME, NAV_ITEMS, STATION } from "@/lib/brand";

const SOCIALS = [
{ key: "facebook_url", label: "Facebook", Icon: Facebook },
{ key: "tiktok_url", label: "TikTok", Icon: Music2 },
{ key: "youtube_url", label: "YouTube", Icon: Youtube },
{ key: "instagram_url", label: "Instagram", Icon: Instagram }];


export default function SiteMenu({ open, onOpenChange }) {
  const { nowPlaying, station } = usePlayer();
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const isAdmin = user?.role === "admin";
  const socials = SOCIALS.map((social) => ({ ...social, href: station?.[social.key] })).filter(
    (social) => social.href
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[86vw] max-w-sm border-l border-border bg-card">
        <SheetHeader className="text-left">
          <SheetTitle className="text-2xl text-foreground [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{APP_NAME}</SheetTitle>
          <p className="uppercase tracking-[0.2em] text-brand-pink font-normal [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-[10px]">
            {STATION.frequency} · {STATION.slogan}
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-1">
          {NAV_ITEMS.map((item) =>
          <Link
            key={item.to}
            to={item.to}
            onClick={() => onOpenChange(false)}
            className="flex min-h-11 items-center rounded-xl px-3 py-3 text-base font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-brand-pink">
            
              {item.label}
            </Link>
          )}
        </div>

        {nowPlaying?.title &&
        <div className="mt-6 rounded-2xl bg-muted p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">À l'antenne</p>
            <p className="mt-1 font-display text-lg text-foreground">{nowPlaying.title}</p>
            {nowPlaying.host && <p className="text-sm text-muted-foreground">{nowPlaying.host}</p>}
          </div>
        }

        {socials.length > 0 &&
        <div className="mt-6">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Suivez-nous
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {socials.map(({ key, label, href, Icon }) =>
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={label}
              className="grid min-h-11 aspect-square place-items-center rounded-xl bg-muted text-foreground/60 transition-colors hover:bg-brand-gold/15 hover:text-brand-pink">
              
                  <Icon className="h-5 w-5" />
                </a>
            )}
            </div>
          </div>
        }

        <div className="mt-8 space-y-1 border-t border-border pt-4 text-sm">
          {isAdmin &&
          <Link
            to="/studio"
            onClick={() => onOpenChange(false)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted">
            
              <ShieldCheck className="h-4 w-4 text-brand-forest" /> Espace studio
            </Link>
          }
          {!isLoadingAuth && !isAuthenticated &&
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              navigateToLogin();
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-foreground/80 hover:bg-muted">
            
            <LogIn className="h-4 w-4 text-brand-pink" /> Se connecter
          </button>
          }
          {isAuthenticated &&
          <>
            <Link
              to="/compte"
              onClick={() => onOpenChange(false)}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted">
              
              <User className="h-4 w-4 text-brand-pink" /> Mon compte
            </Link>
            <Link
              to="/favoris"
              onClick={() => onOpenChange(false)}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted">
              
              <BellRing className="h-4 w-4 text-brand-pink" /> Mes favoris
            </Link>
          </>
          }
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              // On laisse la feuille se refermer avant d'ouvrir la fenêtre d'installation.
              setTimeout(openInstallDialog, 240);
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-foreground/80 hover:bg-muted">
            
            <Smartphone className="h-4 w-4 text-brand-gold" /> Installer MY VIE RADIO
          </button>
          <Link
            to="/telechargement"
            onClick={() => onOpenChange(false)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted">
            
            <Download className="h-4 w-4 text-brand-gold" /> Télécharger l'application
          </Link>
          <Link
            to="/confidentialite"
            onClick={() => onOpenChange(false)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-foreground/80 hover:bg-muted">
            
            <ShieldCheck className="h-4 w-4 text-brand-pink" /> Politique de confidentialité
          </Link>
        </div>
      </SheetContent>
    </Sheet>);

}