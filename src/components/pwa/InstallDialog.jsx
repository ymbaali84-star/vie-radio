import { useEffect, useRef, useState } from "react";
import { Check, Download, Smartphone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { LOGO_URL, APP_NAME, STATION } from "@/lib/brand";
import { promptInstall, useInstallState, writeChoice } from "@/lib/pwa-install";
import InstallInstructions from "@/components/pwa/InstallInstructions";

/**
 * Fenêtre d'installation : invitation de première visite et accès permanent
 * depuis le menu. Sur Android et ordinateur, le bouton déclenche l'installation
 * native du navigateur ; sur iPhone, il affiche les étapes manuelles.
 */
export default function InstallDialog({
  open,
  onOpenChange,
  source = "manual",
  startView = "intro",
}) {
  const { canPrompt, installed, platform } = useInstallState();
  const [view, setView] = useState(startView);
  const [busy, setBusy] = useState(false);
  const acceptedRef = useRef(false);

  useEffect(() => {
    if (open) {
      setView(startView === "steps" ? "steps" : "intro");
      setBusy(false);
      acceptedRef.current = false;
    }
  }, [open, startView]);

  // La mémoire du choix est écrite à la fermeture, quel que soit le geste
  // (bouton « PLUS TARD », croix, touche Échap) : l'invitation ne revient plus.
  const handleOpenChange = (next) => {
    if (!next) {
      if (installed || acceptedRef.current) writeChoice("installed");
      else if (source === "auto") writeChoice("later");
    }
    onOpenChange(next);
  };

  const closeLater = () => {
    handleOpenChange(false);
  };

  const handleInstall = async () => {
    if (!canPrompt) {
      setView("steps");
      return;
    }
    setBusy(true);
    const outcome = await promptInstall();
    setBusy(false);
    if (outcome === "accepted") {
      acceptedRef.current = true;
      handleOpenChange(false);
      return;
    }
    if (outcome === "dismissed") {
      handleOpenChange(false);
      return;
    }
    setView("steps");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[92vw] overflow-hidden rounded-3xl border-border bg-card p-0 sm:max-w-md">
        <div className="relative overflow-hidden px-5 pb-5 pt-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-20%,rgba(229,178,35,0.22),transparent_65%)]" />

          <div className="relative flex flex-col items-center text-center">
            <Image
              src={LOGO_URL}
              alt={`Logo ${APP_NAME}`}
              className="h-16 w-16 rounded-2xl object-cover ring-1 ring-border"
            />
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-pink">
              {STATION.frequency} · {STATION.slogan}
            </p>

            {installed ? (
              <>
                <DialogTitle className="mt-2 font-brand text-xl font-bold text-foreground">
                  {APP_NAME} est déjà installée
                </DialogTitle>
                <DialogDescription className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Vous profitez déjà de l'application en plein écran. Bonne écoute !
                </DialogDescription>
                <div className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gold/10 px-3 py-3 text-[13px] font-medium text-brand-pink ring-1 ring-brand-gold/30">
                  <Check className="h-4 w-4" /> Installation active
                </div>
                <Button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="mt-4 min-h-11 w-full rounded-xl bg-brand-gold text-[14px] font-semibold text-brand-ink hover:bg-brand-gold/90"
                >
                  FERMER
                </Button>
              </>
            ) : view === "intro" ? (
              <>
                <DialogTitle className="mt-2 font-brand text-xl font-bold leading-snug text-foreground">
                  Emportez {APP_NAME} partout avec vous !
                </DialogTitle>
                <DialogDescription className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
                  Installez notre application sur votre téléphone et profitez de votre radio
                  préférée en un seul clic.
                </DialogDescription>

                <div className="mt-5 flex w-full flex-col gap-2.5">
                  <Button
                    type="button"
                    onClick={handleInstall}
                    disabled={busy}
                    className="min-h-12 w-full rounded-xl bg-brand-gold text-[14px] font-bold uppercase tracking-wide text-brand-ink hover:bg-brand-gold/90"
                  >
                    {canPrompt ? <Download className="mr-2 h-4 w-4" /> : <Smartphone className="mr-2 h-4 w-4" />}
                    {busy ? "INSTALLATION…" : "INSTALLER MAINTENANT"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={closeLater}
                    className="min-h-11 w-full rounded-xl text-[13px] font-semibold uppercase tracking-wide text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    PLUS TARD
                  </Button>
                </div>
              </>
            ) : (
              <>
                <DialogTitle className="mt-2 font-brand text-xl font-bold leading-snug text-foreground">
                  Installer {APP_NAME}
                </DialogTitle>
                <DialogDescription className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Quelques gestes suffisent pour ajouter l'application à votre écran d'accueil.
                </DialogDescription>

                <div className="mt-4 w-full text-left">
                  <InstallInstructions platform={platform} />
                </div>

                <Button
                  type="button"
                  onClick={closeLater}
                  className="mt-4 min-h-11 w-full rounded-xl bg-brand-gold text-[14px] font-semibold text-brand-ink hover:bg-brand-gold/90"
                >
                  J'AI COMPRIS
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}