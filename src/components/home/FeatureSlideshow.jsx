import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

// Diaporama de la carte « En direct » : les deux visuels alternent en fondu et
// vibrent doucement au rythme de la musique quand la radio joue.
const SLIDES = [
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/3c9d1fce0117e3264ffe40a30a32e496_04033c89bf88a6d5d595564c73f8a730_1.jpg",
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/e78c1acfe8ca1d58e09ad7b46175575d_00a40ac4d51bc038c0b009660f1f0af7_2.jpg",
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
        "relative aspect-[4/3] w-full overflow-hidden bg-muted",
        active && "vr-throb"
      )}
    >
      {SLIDES.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={i === index ? alt : ""}
          aria-hidden={i === index ? undefined : "true"}
          fittingType="fill"
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-[1100ms] ease-in-out",
            i === index ? "opacity-100" : "opacity-0"
          )}
        />
      ))}
    </div>
  );
}