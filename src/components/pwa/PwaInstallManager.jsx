import { useEffect, useState } from "react";
import { onOpenInstallDialog, shouldOfferInstall } from "@/lib/pwa-install";
import InstallDialog from "@/components/pwa/InstallDialog";

const FIRST_VISIT_DELAY = 2200;

/**
 * Gère la fenêtre d'installation : proposition unique à la première visite et
 * ouverture depuis le menu. Ne s'affiche jamais si l'application est déjà
 * installée ou si le visiteur a déjà répondu « PLUS TARD ».
 */
export default function PwaInstallManager() {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState("auto");

  useEffect(() => {
    if (!shouldOfferInstall()) return undefined;
    const timer = setTimeout(() => {
      if (!shouldOfferInstall()) return;
      setSource("auto");
      setOpen(true);
    }, FIRST_VISIT_DELAY);
    return () => clearTimeout(timer);
  }, []);

  useEffect(
    () =>
      onOpenInstallDialog(() => {
        setSource("manual");
        setOpen(true);
      }),
    []
  );

  return <InstallDialog open={open} onOpenChange={setOpen} source={source} />;
}