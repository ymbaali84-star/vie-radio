import { Image } from "@/components/ui/image";

const PUB_BANNER_URL =
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/c790bf06f02b1e1a6f5345cb08c4e65b_pub-vie-radio.gif";

/**
 * Bannière publicitaire affichée juste après les programmes de la page d'accueil.
 * Une bannière sponsor active de l'administration prend sa place ; sans bannière,
 * le visuel fixe de la station reste affiché. Purement visuel : aucun clic.
 */
export default function PubBanner({ banner }) {
  const src = banner?.image_url || PUB_BANNER_URL;

  return (
    <div className="overflow-hidden rounded-[22px] ring-1 ring-border vr-rise vr-hover">
      <Image
        src={src}
        fittingType="fill"
        alt={banner?.title ? `Publicité — ${banner.title}` : "Publicité — VIE RADIO"}
        className="block h-auto w-full"
      />
    </div>
  );
}