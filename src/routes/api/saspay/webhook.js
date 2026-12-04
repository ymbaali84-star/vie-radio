import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import { saspayFetch, verifyWebhookSignature } from "@/lib/saspay.server";
import { confirmDonation, findDonationByTransaction, reconcilePendingDonations } from "@/lib/donations.server";

// Événements SasPay qui concernent un don entrant.
const EVENT_STATUS = {
  "transaction.success": "confirme",
  "transaction.failed": "echoue",
  "transaction.cancelled": "annule",
};

const sameAmount = (donationAmount, transactionAmount) =>
  Math.round(Number(donationAmount)) === Math.round(Number(transactionAmount));

export const Route = createFileRoute("/api/saspay/webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const secret = secrets.get("SASPAY_WEBHOOK_SECRET");
        if (!secret) return Response.json({ error: "webhook_secret_missing" }, { status: 503 });

        const rawBody = await request.text();
        const signature = request.headers.get("x-webhook-signature") || "";
        const timestamp = request.headers.get("x-webhook-timestamp") || "";

        const valid = await verifyWebhookSignature(rawBody, signature, timestamp, secret);
        if (!valid) return Response.json({ error: "invalid_signature" }, { status: 403 });

        let payload;
        try {
          payload = JSON.parse(rawBody);
        } catch {
          return Response.json({ error: "invalid_body" }, { status: 400 });
        }

        const nextStatus = EVENT_STATUS[payload?.event];
        if (!nextStatus) return Response.json({ received: true, ignored: true });

        const data = payload?.data || {};
        if (!data.id) return Response.json({ error: "missing_transaction" }, { status: 400 });

        const service = context.getBase44().asServiceRole;

        // Une notification authentique ne suffit pas : SasPay confirme d'abord la transaction.
        let transaction = null;
        if (nextStatus === "confirme") {
          const verified = await saspayFetch(`/payments/${data.id}/verify/`);
          if (!verified.ok || !verified.data) {
            return Response.json({ error: "verify_failed" }, { status: 502 });
          }
          if (String(verified.data.status || "").toUpperCase() !== "SUCCESS") {
            return Response.json({ received: true, pending: true });
          }
          transaction = verified.data;
        }

        const donation = await findDonationByTransaction(service, data);
        if (donation) {
          // Le montant payé doit correspondre au don enregistré.
          if (transaction && !sameAmount(donation.amount, transaction.requested_amount)) {
            return Response.json({ received: true, amount_mismatch: true });
          }
          await confirmDonation(service, donation, nextStatus, {
            saspay_transaction_id: data.id,
            saspay_reference: data.reference || transaction?.reference || "",
            network: data.network || donation.network || "",
          });
          return Response.json({ received: true });
        }

        // Le webhook ne porte pas notre référence : on rapproche les dons récents en
        // attente, en n'acceptant que la session dont la transaction correspond.
        const reconciled =
          nextStatus === "confirme"
            ? await reconcilePendingDonations(service, { transactionId: data.id })
            : 0;
        return Response.json({ received: true, reconciled });
      },
    },
  },
});