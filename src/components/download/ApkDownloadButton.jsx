import { Download } from "lucide-react";
import { APK_URL } from "@/lib/download";

/** Bouton principal : ouvre le lien direct du fichier APK (téléchargement réel). */
export default function ApkDownloadButton() {
  return (
    <a
      href={APK_URL}
      download
      rel="noopener"
      aria-label="Télécharger l'application MY VIE RADIO pour Android (fichier APK)"
      className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-brand-forest px-5 py-4 text-center text-[14px] font-bold uppercase tracking-[0.08em] text-white shadow-[0_18px_40px_-24px_rgba(45,106,55,0.95)] hover:bg-brand-forestLight active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-[15px]"
    >
      <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
      Télécharger pour Android
    </a>
  );
}