import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { PRIVACY_PUBLISHER, PRIVACY_SECTIONS, PRIVACY_UPDATED } from "@/lib/privacy-policy";

export const Route = createFileRoute("/_site/confidentialite")({
  head: () => ({
    meta: [
      { title: "Politique de confidentialité — MY VIE RADIO" },
      {
        name: "description",
        content:
          "Charte de confidentialité de l'application My Vie Radio : données collectées, finalités, conservation, sécurité et droits des auditeurs (Loi n° 2013-450 du 19 juin 2013).",
      },
    ],
  }),
  component: ConfidentialitePage,
});

function Block({ block }) {
  if (block.subtitle) {
    return (
      <h3 className="pt-1 text-sm font-semibold uppercase tracking-[0.12em] text-brand-pink">
        {block.subtitle}
      </h3>
    );
  }
  if (block.list) {
    return (
      <ul className="space-y-2.5">
        {block.list.map((item) => (
          <li key={item} className="flex gap-2.5 text-[15px] leading-relaxed text-foreground/85">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className="text-[15px] leading-relaxed text-foreground/85">{block.p}</p>;
}

function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-card px-6 py-8 ring-1 ring-border sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(229,178,35,0.16),transparent_60%)]" />
        <div className="relative">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-gold/15 text-brand-gold ring-1 ring-brand-gold/30">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h1 className="mt-4 text-[26px] font-semibold leading-tight [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] sm:text-3xl">
            Charte de confidentialité
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Application mobile My Vie Radio</p>
          <p className="mt-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Dernière mise à jour : {PRIVACY_UPDATED}
          </p>

          <div className="mt-6 space-y-2 rounded-2xl bg-muted/60 p-4 text-sm ring-1 ring-border">
            <p className="font-semibold text-foreground">
              {PRIVACY_PUBLISHER.name} · {PRIVACY_PUBLISHER.frequency}
            </p>
            <p className="text-xs text-muted-foreground">
              Éditeur / Responsable du traitement — « {PRIVACY_PUBLISHER.slogan} »
            </p>
            <div className="space-y-1.5 pt-1 text-[13px] text-foreground/80">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-pink" />
                {PRIVACY_PUBLISHER.address}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand-pink" />
                <a
                  href={`mailto:${PRIVACY_PUBLISHER.email}`}
                  className="min-h-11 inline-flex items-center underline-offset-4 hover:text-brand-pink hover:underline"
                >
                  {PRIVACY_PUBLISHER.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand-pink" />
                <a
                  href={`tel:${PRIVACY_PUBLISHER.phone.replace(/\s/g, "")}`}
                  className="min-h-11 inline-flex items-center underline-offset-4 hover:text-brand-pink hover:underline"
                >
                  {PRIVACY_PUBLISHER.phone}
                </a>
              </p>
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Sommaire" className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Sommaire</p>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {PRIVACY_SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="flex min-h-11 items-center text-[13px] font-medium text-foreground/80 transition-colors hover:text-brand-pink"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="space-y-7 rounded-3xl bg-card px-6 py-8 ring-1 ring-border sm:px-9">
        {PRIVACY_SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-20 space-y-3">
            <h2 className="text-lg font-semibold leading-snug [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
              {section.title}
            </h2>
            {section.blocks.map((block, index) => (
              <Block key={`${section.id}-${index}`} block={block} />
            ))}
          </section>
        ))}
      </article>

      <p className="px-1 pb-2 text-center text-xs text-muted-foreground">
        {PRIVACY_PUBLISHER.name} · {PRIVACY_PUBLISHER.frequency} — {PRIVACY_PUBLISHER.address}
      </p>
    </div>
  );
}