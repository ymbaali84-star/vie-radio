import { saspayFetch } from "@/lib/saspay.server";

const PENDING_WINDOW_MS = 24 * 60 * 60 * 1000;
const RECHECK_COOLDOWN_MS = 5000;

// `filter`/`list` renvoient une page ({items}) dès qu'on passe des options.
export function firstRecord(result) {
  if (!result) return null;
  if (Array.isArray(result)) return result[0] || null;
  return result.items?.[0] || null;
}

/** Traduit l'état d'une session SasPay en statut de don. */
export function mapCheckoutStatus(session) {
  const state = String(session?.status || "").toUpperCase();
  const transaction = String(session?.transaction_status || "").toUpperCase();

  if (state === "PAID" || transaction === "SUCCESS") return "confirme";
  if (state === "FAILED" || transaction === "FAILED") return "echoue";
  if (state === "CANCELLED" || state === "EXPIRED" || transaction === "CANCELLED") return "annule";
  return "en_attente";
}

/** Ce que l'auditeur a le droit de voir de son don, et rien de plus. */
export function publicDonation(donation) {
  return {
    reference: donation.reference,
    amount: donation.amount,
    currency: donation.currency || "XOF",
    status: donation.status,
    paidAt: donation.paid_at || null,
    createdAt: donation.created_date || null,
  };
}

// Un don ne change d'état qu'une seule fois : la mise à jour est conditionnée au
// statut encore en attente, ce qui rend les notifications répétées inoffensives.
export async function confirmDonation(service, donation, status, extra = {}) {
  const patch = { status, last_checked_at: new Date().toISOString(), ...extra };
  if (status === "confirme" && !donation.paid_at) patch.paid_at = new Date().toISOString();

  await service.entities.Donation.updateMany(
    { id: donation.id, status: "en_attente" },
    { $set: patch }
  );
  return { ...donation, ...patch };
}

/**
 * Interroge SasPay sur une session encore en attente (filet de sécurité du webhook).
 * `requireTransactionId` n'accepte la confirmation que si la transaction payée est
 * bien celle annoncée par la notification.
 */
export async function refreshDonation(
  service,
  donation,
  { requireTransactionId = "", ignoreCooldown = false } = {}
) {
  if (!donation || donation.status !== "en_attente" || !donation.saspay_checkout_id) return donation;

  const createdAt = new Date(donation.created_date || 0).getTime();
  if (!(Date.now() - createdAt < PENDING_WINDOW_MS)) return donation;

  if (!ignoreCooldown) {
    const lastChecked = new Date(donation.last_checked_at || 0).getTime();
    if (Date.now() - lastChecked < RECHECK_COOLDOWN_MS) return donation;
  }

  const check = await saspayFetch(`/checkout-sessions/${donation.saspay_checkout_id}/status/`);
  if (!check.ok || !check.data) return donation;

  const transactionId = String(check.data.transaction_id || "");
  if (requireTransactionId && transactionId !== requireTransactionId) return donation;

  const next = mapCheckoutStatus(check.data);
  if (next === "en_attente") {
    await service.entities.Donation.update(donation.id, { last_checked_at: new Date().toISOString() });
    return donation;
  }

  return confirmDonation(service, donation, next, {
    saspay_transaction_id: transactionId || donation.saspay_transaction_id || "",
    saspay_reference: check.data.transaction_reference || donation.saspay_reference || "",
  });
}

/** Rapprochement borné : les derniers dons en attente, jamais toute la table. */
export async function reconcilePendingDonations(service, { limit = 25, transactionId = "" } = {}) {
  const page = await service.entities.Donation.filter({ status: "en_attente" }, { sort: "-created_date", limit });
  const rows = page?.items || page || [];
  let confirmed = 0;

  for (const donation of rows) {
    const updated = await refreshDonation(service, donation, {
      requireTransactionId: transactionId,
      ignoreCooldown: Boolean(transactionId),
    });
    if (updated?.status === "confirme") {
      confirmed += 1;
      if (transactionId) break;
    }
  }
  return confirmed;
}

export async function findDonationByTransaction(service, data) {
  if (data?.id) {
    const byTransaction = firstRecord(
      await service.entities.Donation.filter({ saspay_transaction_id: data.id }, { limit: 1 })
    );
    if (byTransaction) return byTransaction;
  }
  if (data?.reference) {
    const byReference = firstRecord(
      await service.entities.Donation.filter({ saspay_reference: data.reference }, { limit: 1 })
    );
    if (byReference) return byReference;
  }
  return null;
}