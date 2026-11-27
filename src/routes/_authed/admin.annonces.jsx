import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import EntityManager from "@/components/admin/EntityManager";

export const Route = createFileRoute("/_authed/admin/annonces")({
  component: AdminAnnonces,
});

const FIELDS = [
  { name: "title", label: "Titre de l'annonce", type: "text", required: true },
  { name: "message", label: "Message", type: "textarea", required: true },
  { name: "active", label: "Visible dans l'app", type: "switch" },
];

function AdminAnnonces() {
  return (
    <EntityManager
      entity={base44.entities.Annonce}
      title="Annonces aux auditeurs"
      description="Les messages importants affichés en haut de l'écran d'accueil de l'application."
      fields={FIELDS}
      defaults={{ active: true }}
    />
  );
}