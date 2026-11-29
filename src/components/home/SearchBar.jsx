import { Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="flex items-center gap-2.5 rounded-full bg-card px-4 py-3 shadow-[0_14px_30px_-26px_rgba(24,26,48,0.9)] ring-1 ring-border vr-rise [animation-delay:0.05s]">
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Rechercher une émission"
        aria-label="Rechercher une émission"
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <Link
        to="/programmes"
        aria-label="Toute la grille des programmes"
        className="-my-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-muted text-foreground/70 transition-colors hover:text-brand-pink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
      >
        <SlidersHorizontal className="h-4 w-4" />
      </Link>
    </div>
  );
}