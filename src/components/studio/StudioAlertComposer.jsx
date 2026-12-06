import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Megaphone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendStudioAlert } from "@/lib/push-fns";

/**
 * Compose une alerte push envoyée à tous les auditeurs : lancement d'un
 * événement spécial, invité exceptionnel, émission en public…
 */
export default function StudioAlertComposer() {
  const send = useServerFn(sendStudioAlert);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const result = await send({ data: { title, message } });
      if (result.sent > 0) {
        toast.success(`Alerte envoyée à ${result.sent} auditeur${result.sent > 1 ? "s" : ""}.`);
      } else {
        toast.error("Aucun téléphone n'a pu être joint pour le moment.");
      }
      setTitle("");
      setMessage("");
    } catch {
      toast.error("Envoi impossible. Vérifiez votre connexion et réessayez.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-gold/15 text-brand-gold">
          <Megaphone className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold">Alerte push aux auditeurs</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Prévenez tous les auditeurs d'un événement spécial en studio. Le message s'affiche
            sur leur téléphone avec un bouton « Écouter ».
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="alert-title" className="text-xs">
            Titre (80 caractères max)
          </Label>
          <Input
            id="alert-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            placeholder="Émission spéciale ce soir à 20h"
            required
            minLength={3}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="alert-message" className="text-xs">
            Message (200 caractères max)
          </Label>
          <Textarea
            id="alert-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={200}
            rows={3}
            placeholder="Un invité exceptionnel vous attend en direct sur VIE RADIO 97.1 FM."
            required
            minLength={3}
          />
        </div>
      </div>

      <Button type="submit" disabled={busy} className="mt-4 h-11 w-full gap-2">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {busy ? "Envoi en cours…" : "Envoyer l'alerte"}
      </Button>
    </form>
  );
}