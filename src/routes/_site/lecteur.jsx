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
    <div className="mx-auto w-full max-w-[520px] pb-2">
      <PlayerHero details />
    </div>
  );
}