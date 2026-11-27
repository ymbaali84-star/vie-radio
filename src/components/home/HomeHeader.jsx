import { Link } from "@tanstack/react-router";
import { Radio } from "lucide-react";
import { STATION } from "@/lib/brand";

export default function HomeHeader() {
  return (
    <div className="flex items-center justify-between gap-3 vr-rise">
      <div>
        <p className="text-[13px] text-muted-foreground">Bienvenue sur</p>
        <h1 className="font-display text-[27px] font-bold leading-tight tracking-[-0.02em] text-foreground">
          {STATION.name}
        </h1>
      </div>
      <Link
        to="/lecteur"
        aria-label="Ouvrir le lecteur"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-card text-brand-red shadow-[0_10px_24px_-16px_rgba(24,26,48,0.6)] ring-1 ring-border transition-transform duration-200 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
      >
        <Radio className="h-5 w-5" />
      </Link>
    </div>
  );
}