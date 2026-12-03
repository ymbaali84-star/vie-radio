import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import Particles from "@/components/Particles";
import { cn } from "@/lib/utils";

// Diaporama de la carte « En direct » : les deux visuels alternent en fondu et
// vibrent doucement au rythme de la musique quand la radio joue.
const SLIDES = [
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/fcf279d9d3d18aaedcddeb277cc9ae09_3c9c8414eecbb08a633b7db7e1934c33_1.jpg",
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/fd8d549e1b4e0f0f31424a91aa6006ff_a9e26f64c92253c0e7dac97c29e8c3e5_2.jpg",
];

const INTERVAL = 4200;

export default function FeatureSlideshow({ alt, active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className={cn(
        "relative aspect-[4/5] w-full overflow-hidden bg-card",
        active && "vr-throb"
      )}
    >
      {SLIDES.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={i === index ? alt : ""}
          aria-hidden={i === index ? undefined : "true"}
          fittingType="fit"
          className={cn(
            "absolute inset-0 h-full w-full object-contain transition-opacity duration-[1100ms] ease-in-out",
            i === index ? "opacity-100" : "opacity-0"
          )}
        />
      ))}
      <Particles contained />
    </div>
  );
}