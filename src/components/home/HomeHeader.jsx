import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { APP_NAME } from "@/lib/brand";

export default function HomeHeader() {
  return (
    <div className="flex items-center justify-between gap-3 vr-rise">
      <div>
        <p className="text-[13px] text-muted-foreground">Bienvenue sur</p>
        <h1 className="font-brand text-[27px] font-bold leading-tight tracking-[-0.02em] text-foreground">
          {APP_NAME}
        </h1>
      </div>

      <Link
        to="/programmes"
        aria-label="Rechercher une émission"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-card text-foreground/70 ring-1 ring-border transition-colors hover:bg-muted hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
      >
        <Search className="h-[18px] w-[18px]" />
      </Link>
    </div>
  );
}