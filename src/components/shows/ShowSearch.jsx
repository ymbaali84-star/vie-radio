import { useMemo } from "react";
import { Clock, Mic, Search, X } from "lucide-react";

/**
 * Champ de recherche des émissions avec suggestions instantanées :
 * dès la première lettre, les programmes correspondants sont proposés.
 */
export default function ShowSearch({ shows, value, onChange, onSelect }) {
  const suggestions = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (query.length < 1) return [];
    return shows
      .filter((show) =>
        `${show.title || ""} ${show.host || ""}`.toLowerCase().includes(query)
      )
      .slice(0, 6);
  }, [shows, value]);

  return (
    <div className="relative z-20">
      <div className="flex items-center gap-2.5 rounded-full bg-card px-4 py-1.5 ring-1 ring-border focus-within:ring-brand-pink">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Rechercher une émission"
          aria-label="Rechercher une émission"
          enterKeyHint="search"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Effacer la recherche"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {suggestions.length > 0 && (
        <ul className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)]">
          {suggestions.map((show) => (
            <li key={show.id}>
              <button
                type="button"
                onClick={() => onSelect(show)}
                className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-brand-pink">
                  <Mic className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {show.title}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 shrink-0" />
                    {show.start_time} — {show.end_time}
                    {show.host ? ` · ${show.host}` : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}