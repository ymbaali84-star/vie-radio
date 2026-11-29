import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";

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