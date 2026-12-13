import { Apple } from "lucide-react";
import { IOS_MESSAGE } from "@/lib/download";

/** Version iPhone : annonce sans lien, l'App Store n'est pas encore disponible. */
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
          La version iOS de MY VIE RADIO est en préparation. En attendant, la radio reste
          accessible depuis votre navigateur.
        </p>
      </div>
    </section>
  );
}