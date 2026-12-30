import { Share, MoreVertical, MonitorDown } from "lucide-react";
import { isIosSafari } from "@/lib/pwa-install";

const STEPS = {
  ios: [
    { text: "Ouvrez myvieradio.com dans Safari.", Icon: Share },
    { text: "Appuyez sur le bouton Partager, en bas de l'écran.", Icon: Share },
    { text: "Choisissez « Sur l'écran d'accueil ».", Icon: MoreVertical },
    { text: "Appuyez sur « Ajouter » : l'icône MY VIE RADIO apparaît.", Icon: Share },
  ],
  android: [
    { text: "Ouvrez le menu ⋮ de votre navigateur.", Icon: MoreVertical },
    { text: "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».", Icon: MoreVertical },
    { text: "Confirmez avec « Installer ».", Icon: Share },
  ],
  desktop: [
    { text: "Repérez l'icône d'installation dans la barre d'adresse.", Icon: MonitorDown },
    { text: "Cliquez sur « Installer ».", Icon: Share },
    { text: "Ou passez par le menu du navigateur, puis « Installer MY VIE RADIO ».", Icon: MoreVertical },
  ],
};

export default function InstallInstructions({ platform }) {
  const steps = STEPS[platform] || STEPS.desktop;
  const safariHint = platform === "ios" && !isIosSafari();

  return (
    <div className="space-y-3">
      {safariHint && (
        <p className="rounded-xl bg-brand-gold/10 px-3 py-2.5 text-[13px] leading-relaxed text-brand-pink ring-1 ring-brand-gold/30">
          Sur iPhone, l'installation se fait uniquement depuis Safari. Ouvrez cette page dans
          Safari pour ajouter MY VIE RADIO à votre écran d'accueil.
        </p>
      )}

      <ol className="space-y-2.5">
        {steps.map(({ text, Icon }, index) => (
          <li key={text} className="flex items-start gap-3 rounded-xl bg-muted/70 px-3 py-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-gold/15 text-[13px] font-semibold text-brand-pink">
              {index + 1}
            </span>
            <span className="flex-1 text-[13px] leading-relaxed text-foreground/85">{text}</span>
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </li>
        ))}
      </ol>

      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Une fois installée, MY VIE RADIO s'ouvre en plein écran, sans barre d'adresse. La radio en
        direct reste disponible avec une connexion Internet.
      </p>
    </div>
  );
}