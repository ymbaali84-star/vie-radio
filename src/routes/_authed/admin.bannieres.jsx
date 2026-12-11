import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import EntityManager from "@/components/admin/EntityManager";

export const Route = createFileRoute("/_authed/admin/bannieres")({
  component: AdminBannieres,
});

const FIELDS = [
  { name: "title", label: "Nom de l'annonceur", type: "text", required: true },
  { name: "description", label: "Accroche", type: "text" },
  { name: "image_url", label: "Bannière", type: "image" },
  { name: "link_url", label: "Lien", type: "text" },
  { name: "sort_order", label: "Ordre d'affichage", type: "number" },
  { name: "active", label: "Affichée dans l'app", type: "switch" },
];

function AdminBannieres() {
  return (
    <EntityManager
      entity={base44.entities.SponsorBanner}
      title="Bannières sponsors"
      description="Les annonces publicitaires : elles défilent en diaporama sur l'accueil, dans l'ordre d'affichage."
      fields={FIELDS}
      defaults={{ active: true, sort_order: 0 }}
    />
  );
}