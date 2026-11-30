import { ArrowDownWideNarrow, ArrowUpWideNarrow, MessageSquare, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

const KINDS = [
  { key: "toutes", label: "Toutes", Icon: null },
  { key: "texte", label: "Écrites", Icon: MessageSquare },
  { key: "vocale", label: "Vocales", Icon: Mic },
];

/** Filtre par type de dédicace et sens de tri, pour la file de modération. */
export default function DedicationFilters({ kind, onKindChange, sort, onSortChange }) {
  const newestFirst = sort === "recent";

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex gap-1 rounded-full border border-border bg-card p-1">
        {KINDS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onKindChange(key)}
            aria-pressed={kind === key}
            className={cn(
              "flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors",
              kind === key
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onSortChange(newestFirst ? "ancien" : "recent")}
        className="flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:text-foreground"
      >
        {newestFirst ? (
          <ArrowDownWideNarrow className="h-3.5 w-3.5" />
        ) : (
          <ArrowUpWideNarrow className="h-3.5 w-3.5" />
        )}
        {newestFirst ? "Plus récentes" : "Plus anciennes"}
      </button>
    </div>
  );
}