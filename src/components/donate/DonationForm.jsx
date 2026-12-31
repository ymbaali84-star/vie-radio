import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Heart, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Image } from "@/components/ui/image";
import { createDonationCheckout } from "@/lib/donation-fns";
import { MAX_AMOUNT, MIN_AMOUNT, formatXof } from "@/lib/donation";

const EMPTY = { amount: "", name: "", email: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PAYMENT_METHODS_IMAGE =
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/078edcf5d7de1420baf09f2f10c086ab_moyens-paiement.png";

export default function DonationForm() {
  const startCheckout = useServerFn(createDonationCheckout);
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState(null);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
      setError(
        `Choisissez un montant entier entre ${formatXof(MIN_AMOUNT)} et ${formatXof(MAX_AMOUNT)}.`
      );
      return;
    }
    if (form.name.trim().length < 2) {
      setError("Indiquez votre nom.");
      return;
    }
    const email = form.email.trim();
    if (!email) {
      setError("Indiquez votre adresse e-mail : SasPay en a besoin pour le paiement et le reçu.");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError("L'adresse e-mail indiquée n'est pas valide.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await startCheckout({
        data: {
          amount,
          name: form.name.trim(),
          email,
          message: form.message.trim() || undefined,
        },
      });
      setCheckout(result);
    } catch {
      setError(
        "Le paiement n'a pas pu être préparé. Vérifiez votre connexion puis réessayez dans un instant."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checkout) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 text-center sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Votre don
        </p>
        <p className="mt-2 font-display text-3xl font-semibold">{formatXof(checkout.amount)}</p>
        <a
          href={checkout.checkoutUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full vr-grad px-7 py-3.5 text-sm font-semibold text-brand-ink shadow-[0_18px_36px_-18px_rgba(201,147,26,0.85)] transition-transform hover:scale-[1.02]"
        >
          Ouvrir la page de paiement <ExternalLink className="h-4 w-4" />
        </a>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Le paiement s'ouvre dans le navigateur de votre téléphone. Référence {checkout.reference}.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Votre don reste « en attente » tant que SasPay n'a pas confirmé le paiement.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="space-y-1.5">
        <Label htmlFor="amount">Montant du don (FCFA)</Label>
        <Input
          id="amount"
          type="number"
          inputMode="numeric"
          min={MIN_AMOUNT}
          max={MAX_AMOUNT}
          step={50}
          value={form.amount}
          onChange={set("amount")}
          placeholder="200"
        />
        <p className="text-xs text-muted-foreground">
          Don volontaire, à partir de {formatXof(MIN_AMOUNT)}.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">Votre nom</Label>
        <Input
          id="name"
          value={form.name}
          onChange={set("name")}
          placeholder="Ex. Grâce K."
          maxLength={80}
          autoComplete="name"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Votre e-mail</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          value={form.email}
          onChange={set("email")}
          placeholder="Ex. grace@exemple.com"
          maxLength={160}
          autoComplete="email"
        />
        <p className="text-xs text-muted-foreground">
          Obligatoire : SasPay l'utilise pour le paiement et vous envoie le reçu.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Message au studio (facultatif)</Label>
        <Textarea
          id="message"
          value={form.message}
          onChange={set("message")}
          rows={3}
          maxLength={300}
          placeholder="Un mot d'encouragement pour l'équipe…"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full min-h-12 items-center justify-center gap-2 rounded-full vr-grad px-6 py-3.5 text-sm font-semibold text-brand-ink shadow-[0_18px_36px_-18px_rgba(201,147,26,0.85)] transition-transform hover:scale-[1.01] disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4" />}
        {submitting ? "Préparation du paiement…" : "Faire un don"}
      </button>

      <div className="space-y-2 pt-1">
        <p className="text-center text-[12px] font-medium text-muted-foreground">
          Moyens de paiement acceptés
        </p>
        <Image
          src={PAYMENT_METHODS_IMAGE}
          alt="Wave, Moov Africa, Orange et MTN"
          fittingType="fit"
          className="mx-auto h-auto w-1/2"
        />
      </div>
    </form>
  );
}