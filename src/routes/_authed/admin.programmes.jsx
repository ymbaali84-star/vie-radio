import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import EntityManager from "@/components/admin/EntityManager";

export const Route = createFileRoute("/_authed/admin/programmes")({
  component: AdminProgrammes,
});

const FIELDS = [
  { name: "title", label: "Nom de l'émission", type: "text", required: true },
  { name: "host", label: "Animateur(s)", type: "text" },
  { name: "days", label: "Jours de diffusion", type: "days" },
  { name: "start_time", label: "Heure de début", type: "time", required: true },
  { name: "end_time", label: "Heure de fin", type: "time", required: true },
  { name: "description", label: "Description", type: "textarea" },
  { name: "image_url", label: "Visuel", type: "image" },
  { name: "active", label: "Visible dans l'app", type: "switch" },
];

function AdminProgrammes() {
  return (
    <EntityManager
      entity={base44.entities.Show}
      title="Grille des programmes"
      description="Les émissions affichées dans l'application et sur la page Programmes (heure d'Abidjan)."
      fields={FIELDS}
      defaults={{ active: true, days: ["lun", "mar", "mer", "jeu", "ven"] }}
    />
  );
}