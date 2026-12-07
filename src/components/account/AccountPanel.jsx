import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { deleteMyAccount } from "@/lib/server-fns";
import FavoriteShowsPanel from "@/components/account/FavoriteShowsPanel";
import { useAuth } from "@/lib/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle } from
"@/components/ui/alert-dialog";

export default function AccountPanel() {
  const { user } = useAuth();
  const removeAccount = useServerFn(deleteMyAccount);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const confirmDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      await removeAccount();
      toast.success("Votre compte a été supprimé.");
      try {
        await base44.auth.logout(`${window.location.origin}/`);
      } catch {
        window.location.href = "/";
      }
    } catch {
      setDeleting(false);
      setOpen(false);
      setError("La suppression n'a pas abouti. Réessayez plus tard ou contactez le studio.");
      toast.error("Suppression du compte impossible.");
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-muted text-brand-pink">
            <UserRound className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
              {user?.full_name || "Auditeur VIE RADIO"}
            </p>
            <p className="truncate text-sm text-muted-foreground">{user?.email || "—"}</p>
          </div>
        </div>
      </section>

      <FavoriteShowsPanel />

      <section className="rounded-3xl border border-destructive/25 bg-destructive/5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-base">Supprimer mon compte</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Votre accès à l'espace studio et à vos dédicaces sera fermé immédiatement. Cette
              action est définitive et ne peut pas être annulée.
            </p>
          </div>
        </div>

        {error &&
        <p className="mt-4 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        }

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-destructive/40 bg-card px-5 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10">
          
          <Trash2 className="h-4 w-4" /> Supprimer mon compte
        </button>
      </section>

      <AlertDialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer définitivement ce compte ?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <span className="block">
                Votre compte {user?.email ? `(${user.email}) ` : ""}sera supprimé et vous serez
                déconnecté de VIE RADIO.
              </span>
              <span className="block">
                Vous perdrez l'accès à l'espace studio et à l'historique de vos dédicaces. Cette
                action est irréversible.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Oui, supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>);

}