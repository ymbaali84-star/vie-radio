import { Image } from "@/components/ui/image";
import { QrCode } from "lucide-react";

/** QR code officiel du studio : mène au téléchargement de l'application Android. */
const QR_URL =
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/ff9a48647a90df3c743757c8e002dbf1_qr-android-apk.png";

export default function ApkQrCode() {
  return (
    <div className="mt-6 flex flex-col items-center">
      <p className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <QrCode className="h-4 w-4 text-brand-gold" /> Scannez pour installer
      </p>
      <div className="rounded-2xl bg-white p-3 ring-1 ring-border">
        <Image
          src={QR_URL}
          alt="QR code pour télécharger l'application MY VIE RADIO sur Android"
          className="h-40 w-40 object-contain"
          fittingType="fit"
        />
      </div>
      <p className="mt-3 max-w-[280px] text-center text-[12px] leading-relaxed text-muted-foreground">
        Ouvrez l'appareil photo de votre téléphone Android et visez le code pour lancer le
        téléchargement.
      </p>
    </div>
  );
}