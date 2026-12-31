import { Apple, Smartphone } from "lucide-react";
import { IOS_MESSAGE } from "@/lib/download";
import { openInstallDialog } from "@/lib/pwa-install";

/**
 * Version iPhone : l'App Store n'est pas encore ouvert, mais la radio s'installe
 * dès maintenant depuis Safari. Le bouton ouvre la fenêtre d'installation
 * existante, directement sur ses étapes (même après un « PLUS TARD »).
 */
export default function IosTeaser() {
  return (
    <section
      aria-labelledby="version-ios"
      className="flex items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-border"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-muted text-foreground">
        <Apple className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2
          id="version-ios"
          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
        >
          Version iPhone (iOS)
        </h2>
        <p className="mt-1 text-[15px] font-semibold text-foreground">{IOS_MESSAGE}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          La version App Store de MY VIE RADIO est en préparation. En attendant, ajoutez la radio à
          votre écran d'accueil depuis Safari : elle s'ouvre ensuite en plein écran, comme une
          application.
        </p>
        <button
          type="button"
          onClick={() => openInstallDialog({ view: "steps" })}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-5 py-2.5 text-[14px] font-semibold text-brand-ink transition-opacity hover:opacity-90 sm:w-auto"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          Installer sur iPhone
        </button>
      </div>
    </section>
  );
}