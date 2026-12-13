import { CheckCircle2, ShieldAlert } from "lucide-react";
import { APP_FEATURES } from "@/lib/download";

const STEPS = [
  "Appuyez sur le bouton Android : le fichier APK se télécharge sur votre téléphone.",
  "Ouvrez le fichier depuis vos téléchargements ou la notification.",
  "Si Android le demande, autorisez l'installation depuis cette source, puis validez.",
];

export default function InstallGuide() {
  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-card p-5 ring-1 ring-border sm:p-6">
        <h2 className="text-lg font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
          Installer sur Android
        </h2>
        <ol className="mt-4 space-y-3">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3 text-[15px] leading-relaxed text-foreground/85">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-gold/15 text-[12px] font-semibold text-brand-gold ring-1 ring-brand-gold/30">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex gap-2 rounded-2xl bg-muted/60 p-3 text-[13px] leading-relaxed text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
          L'APK vient directement de VIE RADIO. N'installez jamais une copie reçue d'une autre
          source.
        </p>
      </div>

      <div className="rounded-3xl bg-card p-5 ring-1 ring-border sm:p-6">
        <h2 className="text-lg font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
          Ce que vous retrouvez dans l'application
        </h2>
        <ul className="mt-4 space-y-2.5">
          {APP_FEATURES.map((feature) => (
            <li key={feature} className="flex gap-2.5 text-[15px] leading-relaxed text-foreground/85">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-forestLight" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}