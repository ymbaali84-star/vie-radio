import { Image } from "@/components/ui/image";

const PUB_BANNER_URL =
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/e2a7f39d8ed4659490dc230e383e5a13_pub-banner.gif";

/**
 * Bannière publicitaire affichée juste après les programmes de la page d'accueil.
 * Purement visuelle : aucun clic, aucun lien.
 */
export default function PubBanner() {
  return (
    <div className="overflow-hidden rounded-[22px] ring-1 ring-border vr-rise vr-hover">
      <Image
        src={PUB_BANNER_URL}
        fittingType="fill"
        alt="Publicité — VIE RADIO"
        className="block h-auto w-full"
      />
    </div>
  );
}