import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Smartphone } from "lucide-react";
import { Image } from "@/components/ui/image";
import StoreButton from "@/components/download/StoreButton";
import InstallGuide from "@/components/download/InstallGuide";
import { LOGO_URL, STATION } from "@/lib/brand";
import { loadStationConfig } from "@/lib/catalog";
import { ANDROID_REQUIREMENT, downloadLinks, IOS_REQUIREMENT } from "@/lib/download";

export const Route = createFileRoute("/_site/telecharger")({
  head: () => ({
    meta: [
      { title: "Télécharger l'application — MY VIE RADIO" },
      {
        name: "description",
        content:
          "Installez l'application MY VIE RADIO sur Android (APK) ou iPhone (App Store) et écoutez VIE RADIO 97.1 FM en direct où que vous soyez.",
      },
    ],
  }),
  component: TelechargerPage,
});

function TelechargerPage() {
  const [links, setLinks] = useState({ apk: "", store: "" });

  useEffect(() => {
    loadStationConfig()
      .then((rows) => setLinks(downloadLinks(rows?.[0])))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-card px-6 py-8 ring-1 ring-border sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(229,178,35,0.16),transparent_60%)]" />
        <div className="relative">
          <Image
            src={LOGO_URL}
            alt="Logo VIE RADIO"
            className="h-16 w-[76px] rounded-2xl object-cover ring-1 ring-border"
          />
          <h1 className="mt-4 text-[26px] font-semibold leading-tight [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] sm:text-3xl">
            Emportez VIE RADIO partout
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            {STATION.frequency} en direct, les programmes, vos dédicaces et les replays dans une
            application gratuite.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <StoreButton
              platform="android"
              href={links.apk}
              subtitle="Téléchargement direct"
              title="Android — APK"
              availableLabel="Télécharger le fichier APK"
            />
            <StoreButton
              platform="ios"
              href={links.store}
              subtitle="App Store"
              title="iPhone et iPad"
              availableLabel="Ouvrir la fiche App Store"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-3.5 w-3.5 text-brand-gold" />
              {ANDROID_REQUIREMENT}
            </span>
            <span>{IOS_REQUIREMENT}</span>
          </div>
        </div>
      </header>

      <InstallGuide />

      <p className="px-1 pb-2 text-center text-xs text-muted-foreground">
        Application gratuite · {STATION.name} {STATION.frequency} — {STATION.slogan}
      </p>
    </div>
  );
}