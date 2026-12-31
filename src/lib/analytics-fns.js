import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  gaDailyReport,
  gaRealtimeReport,
  googleAnalyticsToken,
  listGaProperties,
} from "@/lib/google-analytics.server";

import {
  ACTIVE_WINDOW_MS,
  STALE_AFTER_MS,
  pingPresence,
  stopPresence,
} from "@/lib/presence.server";

const presenceSchema = z.object({
  session_id: z.string().trim().min(6).max(64).optional(),
  session_token: z.string().trim().min(16).max(128).optional(),
  show_title: z.string().trim().max(120).optional(),
});

const stopSchema = z.object({
  session_id: z.string().trim().min(6).max(64),
  session_token: z.string().trim().min(16).max(128),
});

const propertySchema = z.object({ propertyId: z.string().trim().max(40) });

function requireAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
}

/**
 * Signe de vie du lecteur. Public : on écoute la radio sans compte.
 * L'écriture passe par le serveur, l'entité reste privée (administration uniquement).
 * Le serveur seul ouvre la session et remet son jeton : un appelant ne peut donc
 * rafraîchir qu'une session dont il détient le secret, jamais une autre.
 */
export const pingListening = createServerFn({ method: "POST" })
  .validator(presenceSchema)
  .handler(({ data, context }) => pingPresence(context.getBase44().asServiceRole, data));

/** Arrêt propre : l'auditeur n'est plus compté dès qu'il coupe le direct. */
export const stopListening = createServerFn({ method: "POST" })
  .validator(stopSchema)
  .handler(({ data, context }) => stopPresence(context.getBase44().asServiceRole, data));

/** Estimation des auditeurs à l'écoute maintenant. Réservé aux administrateurs. */
export const getLiveAudience = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireAdmin(context);
    const presences = context.getBase44().asServiceRole.entities.ListenPresence;
    const now = Date.now();

    const [active] = await Promise.all([
      presences.filter(
        { last_seen: { $gte: new Date(now - ACTIVE_WINDOW_MS).toISOString() } },
        { limit: 500 }
      ),
      presences
        .deleteMany({ last_seen: { $lt: new Date(now - STALE_AFTER_MS).toISOString() } })
        .catch(() => {}),
    ]);

    const rows = active?.items || [];
    const byShow = new Map();
    rows.forEach((row) => {
      const key = row.show_title || "Hors émission";
      byShow.set(key, (byShow.get(key) || 0) + 1);
    });

    return {
      active: rows.length,
      shows: [...byShow.entries()]
        .map(([title, count]) => ({ title, count }))
        .sort((first, second) => second.count - first.count),
      checkedAt: new Date().toISOString(),
    };
  });

/** État de la connexion Google Analytics et propriétés disponibles. */
export const getGaOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireAdmin(context);
    const base44 = context.getBase44();
    const token = await googleAnalyticsToken(base44);
    if (!token) return { connected: false, properties: [], propertyId: "" };

    const properties = await listGaProperties(token);
    const config = (await base44.entities.StationConfig.list())?.[0] || {};
    const saved = String(config.ga_property_id || "");
    return {
      connected: true,
      properties,
      propertyId: properties.some((property) => property.id === saved) ? saved : "",
    };
  });

/** Chiffres Google Analytics de la propriété choisie : temps réel + 28 derniers jours. */
export const getGaReport = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(propertySchema)
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const token = await googleAnalyticsToken(context.getBase44());
    if (!token) throw Object.assign(new Error("GA_NOT_CONNECTED"), { status: 409 });

    const [realtime, daily] = await Promise.all([
      gaRealtimeReport(token, data.propertyId),
      gaDailyReport(token, data.propertyId),
    ]);

    return {
      realtime,
      days: daily.rows,
      timeZone: daily.timeZone,
      total: daily.rows.reduce((sum, row) => sum + row.users, 0),
      checkedAt: new Date().toISOString(),
    };
  });

/** Mémorise la propriété Analytics du rapport (réglage partagé par tous les admins). */
export const saveGaProperty = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(propertySchema)
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const base44 = context.getBase44();
    const config = (await base44.entities.StationConfig.list())?.[0];

    if (config) {
      await base44.entities.StationConfig.update(config.id, { ga_property_id: data.propertyId });
    } else {
      await base44.entities.StationConfig.create({ ga_property_id: data.propertyId });
    }
    return { propertyId: data.propertyId };
  });