import { useState } from "react";
import { Music2 } from "lucide-react";
import { Image } from "@/components/ui/image";

/**
 * Pochette d'un titre du catalogue. Si le visuel manque ou ne répond plus,
 * une vignette dorée de la station prend sa place : jamais de cadre vide.
 */
export default function TrackCover({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        title={title}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-brand-gold/15 text-brand-gold ring-1 ring-border"
      >
        <Music2 className="h-4 w-4" />
      </span>
    );
  }

  return (
    <span className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] bg-muted">
      <Image
        src={src}
        alt=""
        className="h-full w-full"
        fittingType="fill"
        onError={() => setFailed(true)}
      />
    </span>
  );
}