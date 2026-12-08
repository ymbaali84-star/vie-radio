import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  gaDailyReport,
  gaRealtimeReport,
  googleAnalyticsToken,
  listGaProperties,
} from "@/lib/google-analytics.server";

// Le lecteur envoie un signe de vie toutes les 30 s : au-delà de 90 s sans signe,
// l'auditeur n'est plus compté (application fermée, réseau coupé, écoute arrêtée).
const ACTIVE_WINDOW_MS = 90 * 1000;
// Les sessions abandonnées sont effacées au bout de 2 h pour ne pas gonfler la table.
const STALE_AFTER_MS = 2 * 60 * 60 * 1000;

// Plafond global : une présence n'est créée que tant que la table reste bornée.
const MAX_PRESENCE_ROWS = 1000;
const SHOW_TITLES_TTL = 60 * 1000;
let showTitlesCache = { at: 0, titles: new Set() };

const presenceSchema = z.object({
  session_id: z.string().trim().min(6).max(64).optional(),
  show_title: z.string().trim().max(120).optional(),
});

/** Titres des émissions actives : seul ce que diffuse le catalogue est accepté. */
async function activeShowTitles(base44) {
  if (showTitlesCache.at && Date.now() - showTitlesCache.at < SHOW_TITLES_TTL) {
    return showTitlesCache.titles;
  }
  const page = await base44.entities.Show.filter({ active: true }, { limit: 200 });
  const titles = new Set(
    (page?.items || []).map((show) => String(show.title || "").trim()).filter(Boolean)
  );
  showTitlesCache = { at: Date.now(), titles };
  return titles;
}

const propertySchema = z.object({ propertyId: z.string().trim().max(40) });

function requireAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
}

/**
 * Signe de vie du lecteur. Public : on écoute la radio sans compte.
 * L'écriture passe par le serveur, l'entité reste privée (administration uniquement).
 * L'identifiant de session est remis par le serveur et sert de preuve de création :
 * un appelant ne peut donc mettre à jour que la session qu'il a lui-même ouverte.
 */
export const pingListening = createServerFn({ method: "POST" })
  .validator(presenceSchema)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const presences = base44.entities.ListenPresence;
    const now = new Date().toISOString();

    // Le libellé affiché dans l'administration vient du catalogue, jamais du client.
    const titles = await activeShowTitles(base44);
    const showTitle = data.show_title && titles.has(data.show_title) ? data.show_title : "";

    if (data.session_id) {
      const page = await presences.filter({ session_id: data.session_id }, { limit: 1 });
      const existing = page?.items?.[0];
      if (existing) {
        await presences.update(existing.id, { last_seen: now, show_title: showTitle });
        return { ok: true, session_id: data.session_id };
      }
    }

    const rows = await presences.count({}).catch(() => 0);
    if (rows >= MAX_PRESENCE_ROWS) return { ok: true, session_id: "" };

    const sessionId = `vr-${crypto.randomUUID().replace(/-/g, "")}`;
    await presences.create({ session_id: sessionId, last_seen: now, show_title: showTitle });
    return { ok: true, session_id: sessionId };
  });

/** Arrêt propre : l'auditeur n'est plus compté dès qu'il coupe le direct. */
export const stopListening = createServerFn({ method: "POST" })
  .validator(z.object({ session_id: z.string().trim().min(6).max(64) }))
  .handler(async ({ data, context }) => {
    await context
      .getBase44()
      .asServiceRole.entities.ListenPresence.deleteMany({ session_id: data.session_id });
    return { ok: true };
  });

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