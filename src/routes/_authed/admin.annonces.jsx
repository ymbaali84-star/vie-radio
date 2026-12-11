import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import EntityManager from "@/components/admin/EntityManager";

export const Route = createFileRoute("/_authed/admin/annonces")({
  component: AdminAnnonces,
});

const FIELDS = [
  { name: "title", label: "Titre de l'annonce", type: "text", required: true },
  { name: "message", label: "Message", type: "textarea", required: true },
  {
    name: "duration_days",
    label: "Durée d'affichage (jours)",
    type: "number",
    hint: "Temps d'affichage de l'annonce sur l'application, à partir de sa mise en ligne. Laissez 0 pour aucune limite.",
  },
  { name: "active", label: "Visible dans l'app", type: "switch" },
];

// Fin d'affichage prévue, pour que l'administrateur voie la durée appliquée.
function finAffichage(annonce) {
  const jours = Number(annonce.duration_days || 0);
  if (!jours || jours <= 0) return "Sans limite de durée";
  const debut = new Date(annonce.created_date || annonce.updated_date || Date.now()).getTime();
  const fin = new Date(debut + jours * 24 * 60 * 60 * 1000);
  return `Affichée jusqu'au ${fin.toLocaleDateString("fr-FR")}`;
}

function AdminAnnonces() {
  return (
    <EntityManager
      entity={base44.entities.Annonce}
      title="Annonces aux auditeurs"
      description="Les messages importants affichés en haut de l'écran d'accueil de l'application."
      fields={FIELDS}
      defaults={{ active: true, duration_days: 0 }}
      meta={finAffichage}
    />
  );
}