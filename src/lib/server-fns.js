import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { resolveNowPlaying } from "@/lib/now-playing.server";

/**
 * Titre en cours de diffusion et pochette de l'album, lus depuis le flux de la
 * station. Public : c'est ce qu'affiche le lecteur, même sans compte.
 */
// L'adresse du flux est relue au plus une fois par minute : le lecteur interroge
// cette fonction toutes les 20 s et n'a pas besoin d'une lecture de la base à chaque fois.
const STREAM_TTL = 60 * 1000;
let streamCache = { at: 0, url: "" };

export const getNowPlayingTrack = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  if (!streamCache.at || Date.now() - streamCache.at > STREAM_TTL) {
    const rows = await context.getBase44().entities.StationConfig.list();
    const config = rows?.[0] || {};
    streamCache = { at: Date.now(), url: config.stream_url_high || config.stream_url_low || "" };
  }
  return resolveNowPlaying(streamCache.url);
});

/**
 * Deletes the signed-in user's own account. The User entity can only be removed with
 * service-role rights, so the handler acts as the service role but touches nothing but
 * the caller's own record.
 */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    try {
      await context.getBase44().asServiceRole.entities.User.delete(context.user.id);
    } catch {
      throw new Error("ACCOUNT_DELETE_FAILED");
    }
    return { deleted: true };
  });