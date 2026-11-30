import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import EntityManager from "@/components/admin/EntityManager";

export const Route = createFileRoute("/_authed/admin/musiques")({
  component: AdminMusiques,
});

const FIELDS = [
  { name: "title", label: "Titre", type: "text", required: true },
  { name: "artist", label: "Artiste / Groupe", type: "text" },
  { name: "cover_url", label: "Pochette", type: "image" },
  { name: "youtube_url", label: "Lien YouTube du titre", type: "text" },
  { name: "sort_order", label: "Ordre d'affichage", type: "number" },
  { name: "active", label: "Visible dans l'app", type: "switch" },
];

function AdminMusiques() {
  return (
    <EntityManager
      entity={base44.entities.Musique}
      title="Catalogue musical"
      description="Les titres proposés sur l'accueil, écoutables directement dans l'application."
      fields={FIELDS}
      defaults={{ active: true, sort_order: 0 }}
    />
  );
}