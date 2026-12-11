import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const PUB_BANNER_URL =
  "https://base44.app/api/apps/6b08b142ae9a2111d6c30b2a/files/mp/public/6b08b142ae9a2111d6c30b2a/c790bf06f02b1e1a6f5345cb08c4e65b_pub-vie-radio.gif";

// Chaque annonce publicitaire reste affichée cinq secondes avant la suivante.
const SLIDE_MS = 5000;

/**
 * Diaporama publicitaire de l'accueil : les bannières actives de l'administration
 * défilent automatiquement toutes les cinq secondes. Sans annonce active, le visuel
 * fixe de la station reste affiché. Purement visuel, sauf le lien éventuel de l'annonceur.
 */
export default function PubBanner({ banners = [] }) {
  const slides = banners.filter((banner) => banner.image_url);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length < 2) {
      setActive(0);
      return undefined;
    }
    const id = window.setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      SLIDE_MS
    );
    return () => window.clearInterval(id);
  }, [slides.length]);

  if (!slides.length) {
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

  const current = slides[Math.min(active, slides.length - 1)];

  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] ring-1 ring-border vr-rise">
      {slides.map((slide, index) => {
        const visible = index === active;
        const media = (
          <Image
            src={slide.image_url}
            fittingType="fill"
            alt={slide.title ? `Publicité — ${slide.title}` : "Publicité"}
            className="h-full w-full"
          />
        );

        return (
          <div
            key={slide.id || index}
            aria-hidden={!visible}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out",
              visible ? "opacity-100" : "opacity-0"
            )}
          >
            {slide.link_url ? (
              <a
                href={slide.link_url}
                target="_blank"
                rel="noreferrer noopener"
                tabIndex={visible ? 0 : -1}
                className="block h-full w-full"
              >
                {media}
              </a>
            ) : (
              media
            )}
          </div>
        );
      })}

      {slides.length > 1 && (
        <div
          aria-hidden="true"
          className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-brand-ink/55 px-2 py-1 backdrop-blur-sm"
        >
          {slides.map((slide, index) => (
            <span
              key={slide.id || index}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500",
                index === active ? "w-4 bg-brand-gold" : "w-1.5 bg-white/55"
              )}
            />
          ))}
        </div>
      )}

      {current.title && (
        <span className="sr-only">{`Annonce ${active + 1} sur ${slides.length} : ${current.title}`}</span>
      )}
    </div>
  );
}