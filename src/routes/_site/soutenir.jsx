import { createFileRoute } from "@tanstack/react-router";
import { Heart, ShieldCheck, Smartphone, CreditCard } from "lucide-react";
import { usePlayer } from "@/components/player/PlayerProvider";
import DonationForm from "@/components/donate/DonationForm";
import DonationStatus from "@/components/donate/DonationStatus";

export const Route = createFileRoute("/_site/soutenir")({
  validateSearch: (search) => ({
    don: typeof search.don === "string" ? search.don : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Soutenir VIE RADIO — 97.1 FM" },
      {
        name: "description",
        content:
          "Soutenez VIE RADIO 97.1 FM par un don volontaire : Mobile Money ou carte bancaire, paiement sécurisé SasPay depuis le navigateur de votre téléphone.",
      },
    ],
  }),
  component: SoutenirPage,
});

function SoutenirPage() {
  const { station } = usePlayer();
  const { don } = Route.useSearch();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-card px-6 py-10 text-center ring-1 ring-border sm:px-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(232,76,136,0.16),transparent_60%)]" />
        <div className="relative">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-red/10 text-brand-pink ring-1 ring-brand-red/25">
            <Heart className="h-6 w-6 vr-pulse" />
          </span>
          <h1 className="mt-5 font-semibold text-2xl [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
            Soutenir la radio
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            {station?.donation_note ||
              "Votre don aide VIE RADIO à émettre chaque jour la Bonne Nouvelle à Abidjan et dans toute la diaspora. Merci pour votre générosité."}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Le paiement s'ouvre dans le navigateur de votre téléphone.
          </p>
        </div>
      </div>

      {don ? <DonationStatus token={don} /> : <DonationForm />}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { Icon: Smartphone, title: "Mobile Money", text: "Réseaux disponibles sur SasPay" },
          { Icon: CreditCard, title: "Carte bancaire", text: "Pour la diaspora" },
          { Icon: ShieldCheck, title: "Paiement sécurisé", text: "Confirmé par SasPay" },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-border bg-card p-4">
            <Icon className="h-5 w-5 text-brand-forest" />
            <p className="mt-3 text-sm font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <p className="rounded-2xl border border-border bg-muted/40 px-5 py-4 text-xs leading-relaxed text-muted-foreground">
        VIE RADIO est une radio chrétienne gratuite. Les dons sont des contributions volontaires au
        fonctionnement de la station : ils ne débloquent aucun contenu ni avantage numérique dans
        l'application.
      </p>
    </div>
  );
}