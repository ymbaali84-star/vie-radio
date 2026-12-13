/**
 * Page de téléchargement de l'application MY VIE RADIO.
 * Les liens sont gérés depuis l'administration (réglages de la radio) :
 * l'APK est servi en téléchargement direct, l'iPhone passe par l'App Store.
 */
export const ANDROID_REQUIREMENT = "Android 7.0 ou plus récent";
export const IOS_REQUIREMENT = "iOS 15 ou plus récent";

export const APP_FEATURES = [
  "Le direct 97.1 FM, 24h/24, en haute ou basse qualité",
  "Le programme du jour et la fiche de chaque émission",
  "Vos dédicaces écrites ou vocales au studio",
  "Les replays et la playlist de la station",
];

/**
 * Un lien Google Drive de partage (« /file/d/ID/view ») n'est pas un téléchargement :
 * on le convertit en lien direct. Les autres adresses sont conservées telles quelles.
 */
export function directApkUrl(value) {
  const url = (value || "").trim();
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=download&)?id=)([\w-]{10,})/);
  if (!drive) return url;
  return `https://drive.google.com/uc?export=download&id=${drive[1]}`;
}

export function downloadLinks(config) {
  return {
    apk: directApkUrl(config?.app_apk_url),
    store: (config?.app_store_url || "").trim(),
  };
}