import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, Loader2, RefreshCw, XCircle } from "lucide-react";
import { getDonationStatus } from "@/lib/donation-fns";
import { STATUS_LABELS, formatXof } from "@/lib/donation";

const POLL_MS = 10000;

const TONE = {
  en_attente: { Icon: Clock, className: "bg-primary/10 text-primary ring-primary/25" },
  confirme: { Icon: CheckCircle2, className: "bg-brand-forest/10 text-brand-forest ring-brand-forest/25" },
  echoue: { Icon: XCircle, className: "bg-destructive/10 text-destructive ring-destructive/25" },
  annule: { Icon: XCircle, className: "bg-muted text-muted-foreground ring-border" },
};

export default function DonationStatus({ token }) {
  const loadStatus = useServerFn(getDonationStatus);
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);

  const fetchOnce = useCallback(async () => {
    const result = await loadStatus({ data: { token } });
    setDonation(result);
    setLoading(false);
    setFailed(false);
    return result;
  }, [loadStatus, token]);

  useEffect(() => {
    let alive = true;
    let timer;

    const tick = async () => {
      try {
        const result = await fetchOnce();
        if (alive && result?.status === "en_attente") timer = setTimeout(tick, POLL_MS);
      } catch {
        if (alive) {
          setLoading(false);
          setFailed(true);
        }
      }
    };

    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [fetchOnce]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await fetchOnce();
    } catch {
      setFailed(true);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-3xl border border-border bg-card px-6 py-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Vérification de votre don…
      </div>
    );
  }

  if (failed || !donation) {
    return (
      <div className="rounded-3xl border border-border bg-card px-6 py-8 text-center">
        <p className="font-display text-lg font-semibold">Suivi indisponible</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          {failed
            ? "Impossible de vérifier votre don pour le moment. Réessayez dans un instant."
            : "Ce lien de suivi n'est plus valide."}
        </p>
        {failed && (
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold"
          >
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Réessayer
          </button>
        )}
      </div>
    );
  }

  const tone = TONE[donation.status] || TONE.en_attente;
  const { Icon } = tone;

  return (
    <div className="rounded-3xl border border-border bg-card px-6 py-8 text-center">
      <span className={`mx-auto grid h-14 w-14 place-items-center rounded-full ring-1 ${tone.className}`}>
        <Icon className="h-6 w-6" />
      </span>
      <h2 className="mt-4 font-display text-2xl font-semibold">
        {STATUS_LABELS[donation.status] || STATUS_LABELS.en_attente}
      </h2>
      <p className="mt-2 font-display text-3xl font-semibold">{formatXof(donation.amount)}</p>

      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {donation.status === "confirme" &&
          "Merci pour votre générosité. Votre don a été confirmé par SasPay."}
        {donation.status === "en_attente" &&
          "Votre don n'est pas encore confirmé. Si vous venez de payer, la confirmation arrive dans quelques instants."}
        {donation.status === "echoue" &&
          "Le paiement n'a pas abouti. Aucun montant n'a été prélevé, vous pouvez réessayer."}
        {donation.status === "annule" && "Ce paiement a été annulé. Aucun montant n'a été prélevé."}
      </p>

      <p className="mt-3 text-xs text-muted-foreground">Référence {donation.reference}</p>

      {donation.status === "en_attente" && (
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold"
        >
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Vérifier le paiement
        </button>
      )}
    </div>
  );
}