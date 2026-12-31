import { useState } from "react";
import { Loader2, Send, Check, MessageSquare, Mic } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import VoiceRecorder from "@/components/dedication/VoiceRecorder";
import { cn } from "@/lib/utils";

const EMPTY = { author_name: "", city: "", recipient: "", message: "" };

export default function DedicationForm() {
  const [kind, setKind] = useState("texte");
  const [form, setForm] = useState(EMPTY);
  const [voice, setVoice] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.author_name.trim() || !form.recipient.trim()) {
      setError("Indiquez votre nom et le destinataire de la dédicace.");
      return;
    }
    if (kind === "texte" && !form.message.trim()) {
      setError("Écrivez votre message.");
      return;
    }
    if (kind === "vocale" && !voice) {
      setError("Enregistrez votre note vocale avant d'envoyer.");
      return;
    }
    if (kind === "vocale" && voice.duration < 5) {
      setError("Votre note vocale doit durer au moins 5 secondes.");
      return;
    }

    // Le formulaire reste visible pendant l'envoi : la confirmation n'arrive
    // qu'une fois la dédicace réellement enregistrée (note vocale comprise).
    setSending(true);
    try {
      const payload = {
        author_name: form.author_name.trim(),
        city: form.city.trim(),
        recipient: form.recipient.trim(),
        kind,
        status: "en_attente",
      };

      if (kind === "vocale") {
        const type = voice.blob.type || "audio/webm";
        // iPhone enregistre en audio/mp4, Android en webm : l'extension suit le format réel.
        const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        const file = new File([voice.blob], `dedicace-${Date.now()}.${ext}`, { type });
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
        payload.audio_file_uri = file_uri;
        payload.audio_duration = voice.duration;
        payload.message = form.message.trim();
      } else {
        payload.message = form.message.trim();
      }

      await base44.entities.Dedication.create(payload);
      // Enregistrée par le studio : là seulement on efface le brouillon.
      setForm(EMPTY);
      setVoice(null);
      setSent(true);
    } catch {
      setError(
        "L'envoi n'a pas abouti. Vérifiez votre connexion, ou connectez-vous si le problème persiste."
      );
      toast.error("Votre dédicace n'a pas pu être envoyée.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-3xl border border-brand-forest/20 bg-brand-forest/5 p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-forest text-white">
          <Check className="h-7 w-7" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold">Dédicace envoyée !</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Votre message est arrivé au studio. L'animateur le lira ou le diffusera pendant l'émission.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-6 rounded-full vr-grad px-6 py-3 text-sm font-semibold text-brand-ink"
        >
          Envoyer une autre dédicace
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
        {[
          { key: "texte", label: "Écrite", Icon: MessageSquare },
          { key: "vocale", label: "Vocale", Icon: Mic },
        ].map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setKind(key)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
              kind === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="author">Votre nom ou pseudo</Label>
          <Input id="author" value={form.author_name} onChange={set("author_name")} placeholder="Ex. Grâce K." maxLength={60} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="city">Ville / quartier</Label>
          <Input id="city" value={form.city} onChange={set("city")} placeholder="Ex. Abidjan, Yopougon" maxLength={60} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="recipient">Destinataire</Label>
        <Input id="recipient" value={form.recipient} onChange={set("recipient")} placeholder="À qui adressez-vous ce message ?" maxLength={80} />
      </div>

      {kind === "vocale" && <VoiceRecorder onChange={setVoice} disabled={sending} />}

      <div className="space-y-1.5">
        <Label htmlFor="message">
          {kind === "vocale" ? "Petit mot (facultatif)" : "Votre message"}
        </Label>
        <Textarea
          id="message"
          value={form.message}
          onChange={set("message")}
          rows={4}
          maxLength={500}
          placeholder="Écrivez votre dédicace, un encouragement, un verset…"
        />
        <p className="text-right text-xs text-muted-foreground">{form.message.length}/500</p>
      </div>

      {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3.5 text-sm font-semibold text-brand-ink transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {sending ? "Envoi en cours…" : "Envoyer au studio"}
      </button>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Les dédicaces sont modérées par l'équipe du studio avant diffusion.
      </p>
    </form>
  );
}