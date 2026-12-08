import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const APP_URL = "https://my-vie-radio.base44.app";

/**
 * Prévient le studio (les administrateurs) sur leur téléphone dès qu'une dédicace
 * vocale est enregistrée par un auditeur. Appelé par le workflow d'alerte.
 */
export const Route = createFileRoute("/api/push/new-dedication")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const body = await request.json().catch(() => ({}));
        const dedicationId = typeof body?.dedication_id === "string" ? body.dedication_id : "";
        if (!dedicationId) return Response.json({ error: "dedication_id requis" }, { status: 400 });

        const base44 = context.getBase44().asServiceRole;

        const dedication = await base44.entities.Dedication.get(dedicationId).catch(() => null);
        if (!dedication) return Response.json({ error: "Dédicace introuvable" }, { status: 404 });
        if (dedication.kind !== "vocale") return Response.json({ sent: 0, failed: 0, skipped: true });

        const users = (await base44.entities.User.list()) || [];
        const hosts = users.filter((user) => user?.id && user.role === "admin");
        if (hosts.length === 0) return Response.json({ sent: 0, failed: 0, skipped: true });

        const who = dedication.author_name || "Un auditeur";
        const from = dedication.city ? ` de ${dedication.city}` : "";
        const duration = dedication.audio_duration ? ` (${Math.round(dedication.audio_duration)} s)` : "";
        const title = "Nouvelle dédicace vocale";
        const content = `${who}${from} vient d'enregistrer une dédicace${duration}. À écouter et valider avant diffusion.`;

        let sent = 0;
        let failed = 0;

        for (const host of hosts) {
          try {
            await base44.integrations.Core.SendPushNotification({
              user_id: host.id,
              title,
              content,
              action_label: "Ouvrir le studio",
              action_url: `${APP_URL}/studio`,
            });
            sent += 1;
          } catch {
            failed += 1;
          }
        }

        return Response.json({ sent, failed });
      },
    },
  },
});