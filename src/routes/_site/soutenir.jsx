import { createFileRoute } from "@tanstack/react-router";
import { Heart, ExternalLink, ShieldCheck, Smartphone, CreditCard } from "lucide-react";
import { usePlayer } from "@/components/player/PlayerProvider";

export const Route = createFileRoute("/_site/soutenir")({
  head: () => ({
    meta: [
      { title: "Soutenir VIE RADIO — 97.1 FM" },
      {
        name: "description",
        content:
          "Soutenez VIE RADIO 97.1 FM par un don : Mobile Money (Wave, CinetPay, PayDunya) ou carte bancaire, depuis le navigateur de votre téléphone.",
      },
    ],
  }),
  component: SoutenirPage,
});

function SoutenirPage() {
  const { station } = usePlayer();
  const donationUrl = station?.donation_url;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-center text-cream sm:px-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(212,175,55,0.28),transparent_60%)]" />
        <div className="relative">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-brand-gold/40 bg-brand-gold/10 text-brand-gold">
            <Heart className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold">Soutenir la radio</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-cream/70">
            {station?.donation_note ||
              "Votre don aide VIE RADIO à émettre chaque jour la Bonne Nouvelle à Abidjan et dans toute la diaspora. Merci pour votre générosité."}
          </p>

          {donationUrl ? (
            <a
              href={donationUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02]"
            >
              Faire un don <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <p className="mt-7 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-cream/60">
              Le lien de don sera disponible très bientôt.
            </p>
          )}

          <p className="mt-4 text-[0.68rem] leading-relaxed text-cream/45">
            Le paiement s'ouvre dans le navigateur de votre téléphone.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { Icon: Smartphone, title: "Mobile Money", text: "Wave, CinetPay, PayDunya" },
          { Icon: CreditCard, title: "Carte bancaire", text: "Pour la diaspora" },
          { Icon: ShieldCheck, title: "Paiement sécurisé", text: "Page officielle de la radio" },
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