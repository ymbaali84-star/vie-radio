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
        const service = context.getBase44().asServiceRole;

        // Une notification authentique ne suffit pas : SasPay confirme d'abord la transaction.
        if (nextStatus === "confirme") {
          const verified = await saspayFetch(`/payments/${data.id}/verify/`);
          if (!verified.ok) return Response.json({ error: "verify_failed" }, { status: 502 });
          if (String(verified.payload?.status || "").toUpperCase() !== "SUCCESS") {
            return Response.json({ received: true, pending: true });
          }
        }

        const donation = await findDonationByTransaction(service, data);
        if (donation) {
          await confirmDonation(service, donation, nextStatus, {
            saspay_transaction_id: data.id || donation.saspay_transaction_id || "",
            saspay_reference: data.reference || donation.saspay_reference || "",
            network: data.network || donation.network || "",
          });
          return Response.json({ received: true });
        }

        // Le webhook ne porte pas notre référence : on rapproche les dons récents en attente.
        const reconciled = nextStatus === "confirme" ? await reconcilePendingDonations(service) : 0;
        return Response.json({ received: true, reconciled });
      },
    },
  },
});