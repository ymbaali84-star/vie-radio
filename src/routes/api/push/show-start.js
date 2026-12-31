import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { stationNow, toMinutes } from "@/lib/schedule";
import { readAllPages } from "@/lib/paged-list";

// Une émission est annoncée si elle a démarré dans cette fenêtre (le workflow
// tourne toutes les 5 minutes ; la fenêtre laisse une marge pour les retards).
const WINDOW_MINUTES = 6;
const APP_URL = "https://my-vie-radio.base44.app";

/**
 * Envoie la notification push aux auditeurs qui suivent une émission
 * qui vient de prendre l'antenne. Appelé par le workflow planifié.
 */
export const Route = createFileRoute("/api/push/show-start")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;
        const now = new Date();
        const { dayKey, minutes } = stationNow(now);
        const dateKey = now.toISOString().slice(0, 10);

        const shows = await readAllPages((options) => base44.entities.Show.list(options));
        const starting = shows.filter((show) => {
          if (show.active === false) return false;
          if (!Array.isArray(show.days) || !show.days.includes(dayKey)) return false;
          const start = toMinutes(show.start_time);
          if (start === null) return false;
          const elapsed = minutes - start;
          return elapsed >= 0 && elapsed <= WINDOW_MINUTES;
        });

        if (starting.length === 0) return Response.json({ shows: 0, sent: 0, failed: 0 });

        const byId = new Map(starting.map((show) => [show.id, show]));
        const alerts =
          (await base44.entities.ShowAlert.filter({ show_id: { $in: [...byId.keys()] } })) || [];

        let sent = 0;
        let failed = 0;

        for (const alert of alerts) {
          const show = byId.get(alert.show_id);
          if (!show || !alert.created_by_id) continue;

          const slot = `${dateKey}-${show.start_time}`;
          if (alert.last_notified_slot === slot) continue;

          try {
            await base44.integrations.Core.SendPushNotification({
              user_id: alert.created_by_id,
              title: `${show.title} commence en direct`,
              content: show.host
                ? `${show.host} prend l'antenne sur VIE RADIO 97.1 FM.`
                : "Votre émission favorite commence maintenant sur VIE RADIO 97.1 FM.",
              action_label: "Écouter",
              action_url: `${APP_URL}/lecteur`,
            });
            await base44.entities.ShowAlert.update(alert.id, { last_notified_slot: slot });
            sent += 1;
          } catch {
            failed += 1;
          }
        }

        return Response.json({ shows: starting.length, sent, failed });
      },
    },
  },
});