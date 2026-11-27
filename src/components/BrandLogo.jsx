import { cn } from "@/lib/utils";
import { LOGO_URL } from "@/lib/brand";
import { Image } from "@/components/ui/image";

/**
 * The official VIE RADIO logo. It has a white background, so it always sits on
 * a white surface (sized by className) to blend with it on dark backgrounds.
 */
export default function BrandLogo({ className, rounded = "rounded-xl" }) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-hidden bg-white",
        rounded,
        className
      )}
    >
      <Image
        src={LOGO_URL}
        alt="VIE RADIO 97.1 FM"
        className="h-full w-full"
        fittingType="fit"
      />
    </span>
  );
}