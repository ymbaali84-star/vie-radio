import { createFileRoute } from "@tanstack/react-router";
import ShowDetail from "@/components/shows/ShowDetail";

export const Route = createFileRoute("/_site/programmes_/$showId")({
  head: () => ({
    meta: [
      { title: "Programme — VIE RADIO 97.1 FM" },
      {
        name: "description",
        content: "Découvrez le détail d'une émission de VIE RADIO 97.1 FM : animateurs, horaires et présentation.",
      },
    ],
  }),
  component: ShowDetailPage,
});

function ShowDetailPage() {
  const { showId } = Route.useParams();
  return <ShowDetail showId={showId} />;
}