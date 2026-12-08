# Plan d'implémentation — Dons SasPay (VIE RADIO)

Document de travail. Périmètre approuvé : parcours complet (donateur, vérification, tableau de bord administrateur).
Aucun code dans ce document : il décrit l'architecture, l'état du dépôt et ce qui reste à faire.

## 1. Périmètre approuvé

1. Page Soutenir : montant + coordonnées facultatives, paiement ouvert dans le navigateur externe du téléphone.
2. Initialisation serveur d'une session de paiement SasPay, secrets jamais exposés au navigateur.
3. Retour navigateur et webhook : vérification de l'état réel de la transaction avant tout enregistrement.
4. Statuts gérés : en attente, confirmé, échoué, annulé — sans double confirmation.
5. Tableau de bord administrateur : total confirmé, nombre de donateurs distincts, liste des transactions (nom facultatif, montant, date, moyen de paiement, statut).
6. Interface française, mobile-first, cohérente avec la page Soutenir existante.

## 2. État actuel du dépôt

Le socle du parcours est déjà écrit et respecte les règles de sécurité demandées.

| Élément | Fichier | Rôle |
| --- | --- | --- |
| Client API SasPay | `src/lib/saspay.server.js` | Appels serveur authentifiés par clé secrète, vérification HMAC du webhook (horodatage 5 min, comparaison en temps constant) |
| Règles métier dons | `src/lib/donations.server.js` | Traduction des états SasPay en statuts, mise à jour conditionnelle au statut « en attente » (idempotence), rapprochement borné des dons en attente |
| Initialisation du paiement | `src/lib/donation-fns.js` | Validation du montant côté serveur, création du don « en attente » avec jeton privé, renvoi de l'URL de paiement |
| Statut donateur | `src/lib/donation-fns.js` | Lecture par jeton privé, renvoi d'un sous-ensemble public (aucune donnée sensible) |
| Webhook | `src/routes/api/saspay/webhook.js` | Signature obligatoire, vérification de la transaction auprès de SasPay, contrôle du montant, anti-doublon |
| Page Soutenir | `src/routes/_site/soutenir.jsx` | Formulaire de don et écran de suivi via le paramètre `don` |
| Formulaire | `src/components/donate/DonationForm.jsx` | Montant, nom, message, ouverture du paiement dans un nouvel onglet externe |
| Suivi donateur | `src/components/donate/DonationStatus.jsx` | Statut réel lu avec le jeton privé du donateur |
| Tableau de bord | `src/routes/_authed/admin.dons.jsx` + `src/components/admin/DonationManager.jsx`, `DonationRow.jsx` | Total confirmé, en attente, filtres par statut, liste des 50 derniers dons |
| Données | `base44/entities/Donation.jsonc` | Montant, devise, coordonnées, statut, jetons et identifiants SasPay, réseau, dates |

Transitions d'état appliquées : `en_attente` → `confirme` | `echoue` | `annule`, une seule fois, et uniquement après vérification auprès de SasPay.

## 3. Ce qui reste à faire

### 3.1 Configuration (bloquant)

- Déclarer les secrets serveur : `SASPAY_API_KEY` (clé de production) et `SASPAY_WEBHOOK_SECRET` (secret de signature). Aucun secret n'est actuellement enregistré dans l'application.
- Enregistrer l'URL de notification dans le tableau de bord SasPay : `https://my-vie-radio.base44.app/api/saspay/webhook`, événements `transaction.success`, `transaction.failed`, `transaction.cancelled`.
- Aligner l'URL de retour du paiement sur le domaine publié `https://myvieradio.com` (actuellement une adresse `.base44.app` dans `src/lib/donation-fns.js`).

### 3.2 Validation contre la documentation officielle

Confirmer, avant activation, dans la documentation officielle SasPay : chemin de base de l'API, routes de création de session, de statut et de vérification de paiement, format du corps et du montant, noms des en-têtes de signature, format des événements webhook. Toute divergence avec le code actuel est corrigée à la source, jamais contournée.

### 3.3 Tableau de bord administrateur (à compléter)

- Ajouter le nombre de donateurs distincts (nom ou e-mail renseigné) à côté du total confirmé.
- Afficher explicitement le moyen de paiement (réseau Mobile Money ou carte) dans chaque ligne de transaction.
- Remplacer la liste plafonnée par une pagination « charger plus » sur le curseur de l'entité.
- Conserver les filtres par statut et le bouton d'actualisation existants.

### 3.4 Page Soutenir

- Rien à refondre : vérifier l'affichage du formulaire et de l'écran de suivi à 373 px après configuration.

## 4. Sécurité (règles déjà en place, à préserver)

- Le montant, la devise et la référence sont décidés côté serveur ; le navigateur ne peut pas les imposer.
- Le don est créé en « en attente » avant l'appel SasPay et n'est confirmé qu'après vérification serveur de la transaction.
- Les notifications sans signature valide sont rejetées ; une signature valide ne suffit pas, l'état est revérifié auprès de SasPay.
- Une notification répétée ne peut pas modifier un don déjà tranché.
- Le suivi public n'expose que référence, montant, devise, statut et dates, via un jeton privé non devinable.
- Le tableau de bord est réservé aux administrateurs (règles d'accès de l'entité Donation et route protégée).

## 5. Bloqué en attente d'éléments fournisseurs

- Documentation officielle SasPay confirmant les routes, paramètres et en-têtes utilisés par le code existant.
- Identifiants de production (clé API de production et secret de webhook) à saisir dans les secrets de l'application.

Tant que ces éléments manquent, aucune requête SasPay n'est inventée ni simulée et aucun paiement réel ne peut aboutir.

## 6. Vérification finale (après configuration)

1. Don de test depuis la page Soutenir sur mobile : ouverture du paiement dans le navigateur externe.
2. Retour sur la page Soutenir : statut affiché correspondant à la réalité SasPay.
3. Webhook rejoué deux fois : aucune double confirmation, aucun doublon.
4. Transaction échouée puis annulée : statuts corrects, total confirmé inchangé.
5. Tableau de bord : total, nombre de donateurs et lignes cohérents avec les transactions.

## 7. Explicitement différé

- Aucun autre moyen de paiement (Stripe, Wave direct, etc.).
- Aucun reçu par e-mail, aucune facture PDF.
- Aucun don récurrent ni abonnement.
- Aucun avantage numérique accordé en contrepartie d'un don.
- Aucune modification du parcours de don existant au-delà des points listés en 3.
