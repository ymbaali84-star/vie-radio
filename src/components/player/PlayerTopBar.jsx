import { Link } from "@tanstack/react-router";
import { Check, ChevronLeft, MoreHorizontal, Share2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePlayer } from "@/components/player/PlayerProvider";
import { STATION } from "@/lib/brand";
import { cn } from "@/lib/utils";

const iconButton =
  "grid h-10 w-10 place-items-center rounded-full bg-card text-foreground/70 ring-1 ring-border transition-colors hover:bg-muted hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink";

export default function PlayerTopBar({ onShare }) {
  const { quality, setQuality } = usePlayer();

  return (
    <div className="flex items-center justify-between vr-rise">
      <Link to="/" aria-label="Retour à l'accueil" className={iconButton}>
        <ChevronLeft className="h-5 w-5" />
      </Link>

      <div className="flex items-center gap-2">
        <button type="button" onClick={onShare} aria-label="Partager" className={iconButton}>
          <Share2 className="h-[18px] w-[18px]" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Plus d'options" className={iconButton}>
              <MoreHorizontal className="h-[18px] w-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => setQuality("high")}>
              <Check className={cn("mr-2 h-4 w-4", quality === "high" ? "opacity-100" : "opacity-0")} />
              Flux haute qualité
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setQuality("low")}>
              <Check className={cn("mr-2 h-4 w-4", quality === "low" ? "opacity-100" : "opacity-0")} />
              Économie de données
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <a href={STATION.site} target="_blank" rel="noreferrer noopener">
                Site vieradio.com
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}