/**
 * Extrait l'identifiant d'un lien YouTube (watch, youtu.be, embed, shorts).
 * Un identifiant déjà saisi tel quel est renvoyé inchangé.
 */
export function youtubeId(value) {
  if (!value) return "";
  const match = String(value).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  if (match) return match[1];
  const plain = String(value).trim();
  return /^[A-Za-z0-9_-]{11}$/.test(plain) ? plain : "";
}