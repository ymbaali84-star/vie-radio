/**
 * Téléchargement de l'application MY VIE RADIO.
 *
 * Le fichier APK est hébergé sur Google Drive. Pour publier une nouvelle
 * version de l'application, remplacez uniquement APK_FILE_ID par
 * l'identifiant du nouveau fichier (la partie entre /d/ et /view).
 */
export const APK_FILE_ID = "17M9YlIkap4xBMkk-UD0EIDPNMUvn0SfW";

/**
 * Lien direct : Google renvoie le fichier en pièce jointe (« attachment »),
 * sans page intermédiaire et sans demander de connexion au compte Google.
 */
export const APK_URL = `https://drive.usercontent.google.com/download?id=${APK_FILE_ID}&export=download&confirm=t`;

export const APK_SIZE_LABEL = "6,3 Mo";
export const APK_FILENAME = "My-vie-radio.apk";

export const IOS_MESSAGE = "Bientôt disponible sur l'App Store";

/** Étapes d'installation sur Android. */
export const ANDROID_STEPS = [
  "Téléchargez le fichier APK.",
  "Ouvrez le fichier téléchargé.",
  "Autorisez temporairement l'installation depuis cette source si Android le demande.",
  "Appuyez sur Installer.",
  "Ouvrez MY VIE RADIO et profitez de la radio.",
];