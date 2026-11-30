import { cn } from "@/lib/utils";
import { LOGO_URL } from "@/lib/brand";
import { Image } from "@/components/ui/image";

/**
 * The official VIE RADIO logo. Its artwork carries its own light background, so
 * it sits on the card surface token to blend in both light and dark themes.
 */
export default function BrandLogo({ className, rounded = "rounded-xl" }) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-hidden bg-card hidden",
        rounded,
        className
      )}>
      
      <Image
        src={LOGO_URL}
        alt="VIE RADIO 97.1 FM"
        className="h-full w-full hidden"
        fittingType="fit" />
      
    </span>);

}