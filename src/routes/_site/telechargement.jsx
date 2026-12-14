import { createFileRoute } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import ApkDownloadButton from "@/components/download/ApkDownloadButton";
import ApkQrCode from "@/components/download/ApkQrCode";
import AppBenefits from "@/components/download/AppBenefits";
import InstallSteps from "@/components/download/InstallSteps";
import IosTeaser from "@/components/download/IosTeaser";
import { LOGO_URL } from "@/lib/brand";
import { APK_FILENAME, APK_SIZE_LABEL } from "@/lib/download";

export const Route = createFileRoute("/_site/telechargement")({
  head: () => ({
    meta: [
    { title: "Télécharger MY VIE RADIO — Application Android (APK)" },
    {
      name: "description",
      content:
      "Téléchargez l'application MY VIE RADIO pour Android : VIE RADIO 97.1 FM en direct, les programmes, vos dédicaces et les replays. Version iPhone bientôt disponible."
    }]

  }),
  component: TelechargementPage
});

function TelechargementPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-8">
      <header className="relative overflow-hidden rounded-3xl bg-card px-5 py-7 ring-1 ring-border sm:px-9 sm:py-9">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(229,178,35,0.16),transparent_62%)]" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <Image
              src={LOGO_URL}
              alt="Logo MY VIE RADIO"
              className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-border hidden" />
            
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-gold hidden">
                VIE RADIO · 97.1 FM
              </p>
              <h1 className="mt-0.5 font-brand text-[26px] font-bold leading-tight text-foreground sm:text-3xl">
                MY VIE RADIO
              </h1>
            </div>
          </div>

          <p className="mt-5 text-[17px] font-semibold leading-snug text-foreground sm:text-lg">
            « La radio qui vous accompagne partout ! »
          </p>
          <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
            MY VIE RADIO, c'est VIE RADIO 97.1 FM dans votre poche : le direct en continu, les
            programmes, vos dédicaces au studio et les replays, en Côte d'Ivoire comme dans le
            monde entier.
          </p>

          <div className="mt-6">
            <ApkDownloadButton />
          </div>
          <p className="mt-3 text-center text-[12px] text-muted-foreground">
            Application Android – Fichier APK · {APK_SIZE_LABEL} · Gratuite
          </p>
          <p className="mt-1 break-all text-center text-[11px] text-muted-foreground/80">
            {APK_FILENAME}
          </p>

          <ApkQrCode />
        </div>
      </header>

      <IosTeaser />
      <AppBenefits />
      <InstallSteps />

      <p className="px-1 text-center text-[12px] leading-relaxed text-muted-foreground">
        Si Android affiche un avertissement, c'est le contrôle habituel des applications
        installées hors du Play Store : vous pouvez poursuivre l'installation en toute confiance,
        le fichier provient du studio VIE RADIO.
      </p>
    </div>);

}