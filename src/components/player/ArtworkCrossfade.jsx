import { useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

/**
 * Empile les pochettes : la nouvelle apparaît en fondu par-dessus l'ancienne,
 * sans clignotement ni image blanche au changement de morceau.
 */
export default function ArtworkCrossfade({ src, fallback, alt, className }) {
  const target = src || fallback;
  const counter = useRef(0);
  const [layers, setLayers] = useState([{ key: "initial", src: target }]);

  useEffect(() => {
    setLayers((prev) => {
      if (prev[prev.length - 1]?.src === target) return prev;
      counter.current += 1;
      return [...prev.slice(-1), { key: `layer-${counter.current}`, src: target }];
    });
  }, [target]);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {layers.map((layer, index) => (
        <div
          key={layer.key}
          className={cn(
            "absolute inset-0",
            index === layers.length - 1 && layers.length > 1 && "vr-artwork-in"
          )}
        >
          <Image src={layer.src} alt={alt || ""} fittingType="fill" className="h-full w-full" />
        </div>
      ))}
    </div>
  );
}