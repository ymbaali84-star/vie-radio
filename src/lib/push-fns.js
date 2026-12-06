import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const APP_URL = "https://my-vie-radio.base44.app";
const MAX_RECIPIENTS = 1000;
const CHUNK = 8;

/**
 * Envoie une alerte push à tous les auditeurs de l'application.
 * Réservé au studio : l'appelant doit être connecté et administrateur.
 */
export const sendStudioAlert = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      title: z.string().trim().min(3).max(80),
      message: z.string().trim().min(3).max(200),
    })
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const service = context.getBase44().asServiceRole;
    const users = (await service.entities.User.list()) || [];
    const recipients = users.filter((user) => user?.id).slice(0, MAX_RECIPIENTS);

    let sent = 0;
    let failed = 0;

    for (let index = 0; index < recipients.length; index += CHUNK) {
      const results = await Promise.allSettled(
        recipients.slice(index, index + CHUNK).map((user) =>
          service.integrations.Core.SendPushNotification({
            user_id: user.id,
            title: data.title,
            content: data.message,
            action_label: "Écouter",
            action_url: `${APP_URL}/lecteur`,
          })
        )
      );
      results.forEach((result) => {
        if (result.status === "fulfilled") sent += 1;
        else failed += 1;
      });
    }

    return { total: recipients.length, sent, failed };
  });