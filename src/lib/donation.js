// Valeurs partagées entre le formulaire de don et le serveur.
export const MIN_AMOUNT = 200;
export const MAX_AMOUNT = 500000;

export const STATUS_LABELS = {
  en_attente: "En attente de confirmation",
  confirme: "Don confirmé",
  echoue: "Paiement échoué",
  annule: "Paiement annulé",
};

export function formatXof(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";
  return `${new Intl.NumberFormat("fr-FR").format(value)} FCFA`;
}