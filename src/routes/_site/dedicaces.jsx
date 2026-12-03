import { createFileRoute } from "@tanstack/react-router";
import DedicationForm from "@/components/dedication/DedicationForm";
import PullToRefresh from "@/components/PullToRefresh";

export const Route = createFileRoute("/_site/dedicaces")({
  head: () => ({
    meta: [
    { title: "Dédicaces — VIE RADIO 97.1 FM" },
    {
      name: "description",
      content:
      "Envoyez votre dédicace écrite ou vocale au studio de VIE RADIO 97.1 FM, en direct de Côte d'Ivoire ou de la diaspora."
    }]

  }),
  component: DedicacesPage
});

function DedicacesPage() {
  return (
    <PullToRefresh onRefresh={() => Promise.resolve()} className="mx-auto max-w-2xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Studio
        </p>
        <h1 className="mt-1 font-semibold text-2xl [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">Votre dédicace</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Un mot d'encouragement, un anniversaire, une pensée pour un proche : partagez-le à
          l'antenne. Écrivez-le ou enregistrez une note vocale de 15 à 30 secondes.
        </p>
      </header>

      <DedicationForm />
    </PullToRefresh>);

}