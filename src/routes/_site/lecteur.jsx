import { createFileRoute } from "@tanstack/react-router";
import PlayerHero from "@/components/player/PlayerHero";

export const Route = createFileRoute("/_site/lecteur")({
  head: () => ({
    meta: [
      { title: "Le direct — VIE RADIO 97.1 FM" },
      {
        name: "description",
        content: "Écoutez VIE RADIO 97.1 FM en direct 24h/24 et choisissez la qualité du flux.",
      },
    ],
  }),
  component: PlayerPage,
});

function PlayerPage() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-night-950" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-5 h-[340px] bg-[radial-gradient(120%_50%_at_50%_-5%,rgba(227,27,35,0.32),transparent_65%)]"
      />
      <div className="relative mx-auto w-full max-w-[560px] pb-4">
        <PlayerHero />
      </div>
    </div>
  );
}