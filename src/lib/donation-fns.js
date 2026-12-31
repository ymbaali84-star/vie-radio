import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { saspayApiKey, saspayFetch } from "@/lib/saspay.server";
import { firstRecord, publicDonation, refreshDonation } from "@/lib/donations.server";
import { MAX_AMOUNT, MIN_AMOUNT } from "@/lib/donation";

const APP_URL = "https://myvieradio.com";

const checkoutSchema = z.object({
  amount: z.number().int().min(MIN_AMOUNT).max(MAX_AMOUNT),
  name: z.string().trim().min(2).max(80),
  // SasPay refuse une session sans adresse e-mail (« customer_email : Ce champ
  // est obligatoire ») : on l'exige ici pour ne jamais appeler l'API en vain.
  email: z
    .string()
    .trim()
    .min(5)
    .max(160)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
  phone: z.string().trim().max(30).optional(),
  message: z.string().trim().max(300).optional(),
});

/**
 * Ouvre une session de checkout hébergé SasPay pour un don volontaire.
 * Le montant est validé ici : le navigateur ne décide jamais du prix.
 */
export const createDonationCheckout = createServerFn({ method: "POST" })
  .validator(checkoutSchema)
  .handler(async ({ data, context }) => {
    const apiKey = saspayApiKey();
    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "");
    const reference = `DON-${Date.now().toString(36).toUpperCase()}`;

    const created = await saspayFetch("/checkout-sessions/", {
      method: "POST",
      key: apiKey,
      body: {
        amount: `${data.amount}.00`,
        currency: "XOF",
        description: `Don VIE RADIO ${reference}`,
        country: "CI",
        customer_name: data.name,
        customer_email: data.email,
        ...(data.phone ? { customer_phone: data.phone } : {}),
        return_url: `${APP_URL}/soutenir?don=${token}`,
        metadata: { donation_reference: reference },
      },
    });

    const session = created.data;
    if (!created.ok || !session?.checkout_url) {
      throw Object.assign(new Error("SASPAY_CHECKOUT_FAILED"), { status: created.status });
    }

    await context.getBase44().asServiceRole.entities.Donation.create({
      reference,
      amount: data.amount,
      currency: "XOF",
      donor_name: data.name,
      donor_email: data.email || "",
      donor_phone: data.phone || "",
      message: data.message || "",
      status: "en_attente",
      access_token: token,
      saspay_checkout_id: session.id || "",
      saspay_checkout_url: session.checkout_url,
    });

    return {
      token,
      reference,
      amount: data.amount,
      checkoutUrl: session.checkout_url,
    };
  });

const statusSchema = z.object({ token: z.string().min(16).max(128) });

/**
 * État d'un don, lu avec le jeton privé du donateur. Le statut n'est jamais
 * déduit du retour navigateur : SasPay est interrogé tant que le don est en attente.
 */
export const getDonationStatus = createServerFn({ method: "POST" })
  .validator(statusSchema)
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const found = await service.entities.Donation.filter({ access_token: data.token }, { limit: 1 });
    const donation = firstRecord(found);
    if (!donation) return null;

    const refreshed = await refreshDonation(service, donation);
    return publicDonation(refreshed || donation);
  });