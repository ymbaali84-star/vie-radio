import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import EntityManager from "@/components/admin/EntityManager";

export const Route = createFileRoute("/_authed/admin/replays")({
  component: AdminReplays,
});

const FIELDS = [
  { name: "title", label: "Titre du replay", type: "text", required: true },
  { name: "host", label: "Animateur(s)", type: "text" },
  { name: "audio_url", label: "Lien audio (MP3)", type: "text", required: true },
  { name: "published_date", label: "Date de publication", type: "date" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "image_url", label: "Visuel", type: "image" },
  { name: "active", label: "Publié", type: "switch" },
];

function AdminReplays() {
  return (
    <EntityManager
      entity={base44.entities.Replay}
      title="Replays"
      description="Les émissions disponibles à la réécoute dans l'application."
      fields={FIELDS}
      defaults={{ active: true }}
    />
  );
}