import { useState } from "react";
import { Check, MoreHorizontal, Share2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger } from
"@/components/ui/dropdown-menu";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import BackButton from "@/components/BackButton";
import { usePlayer } from "@/components/player/PlayerProvider";
import { STATION } from "@/lib/brand";
import { cn } from "@/lib/utils";

const iconButton =
"grid h-11 w-11 place-items-center rounded-full bg-card text-foreground/70 ring-1 ring-border transition-colors hover:bg-muted hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink";

const optionRow =
"flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-foreground/80 transition-colors hover:bg-muted";

// Same options for the desktop menu and the phone bottom sheet.
function OptionsList({ quality, setQuality, onDone }) {
  return (
    <>
      <button
        type="button"
        className={optionRow}
        onClick={() => {
          setQuality("high");
          onDone();
        }}>
        
        <Check className={cn("h-4 w-4 text-brand-pink", quality === "high" ? "opacity-100" : "opacity-0")} />
        Flux haute qualité
      </button>
      <button
        type="button"
        className={optionRow}
        onClick={() => {
          setQuality("low");
          onDone();
        }}>
        
        <Check className={cn("h-4 w-4 text-brand-pink", quality === "low" ? "opacity-100" : "opacity-0")} />
        Économie de données
      </button>
      <div className="my-1 h-px bg-border" />
      <a
        href={STATION.site}
        target="_blank"
        rel="noreferrer noopener"
        className={optionRow}
        onClick={onDone}>
        
        Site vieradio.com
      </a>
    </>);

}

export default function PlayerTopBar({ onShare }) {
  const { quality, setQuality } = usePlayer();
  const [optionsOpen, setOptionsOpen] = useState(false);

  return (
    <div className="flex items-center justify-between vr-rise">
      <BackButton />

      <div className="flex items-center gap-2">
        <button type="button" onClick={onShare} aria-label="Partager" className={iconButton}>
          <Share2 className="h-[18px] w-[18px]" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Plus d'options" className={cn(iconButton, "hidden md:grid")}>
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

        <Drawer open={optionsOpen} onOpenChange={setOptionsOpen} shouldScaleBackground={false}>
          <DrawerTrigger asChild>
            <button type="button" aria-label="Plus d'options" className={cn(iconButton, "md:hidden hidden")}>
              <MoreHorizontal className="h-[18px] w-[18px] hidden" />
            </button>
          </DrawerTrigger>
          <DrawerContent className="border-border bg-card pb-[calc(env(safe-area-inset-bottom)+16px)]">
            <DrawerTitle className="px-5 pt-2 text-left font-display text-base text-foreground">
              Options du lecteur
            </DrawerTitle>
            <div className="mt-3 space-y-1 px-3">
              <OptionsList quality={quality} setQuality={setQuality} onDone={() => setOptionsOpen(false)} />
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>);

}