/** Classement des émissions les plus écoutées dans l'application. */
export default function ShowRanking({ rows }) {
  const top = rows.slice(0, 6);
  const max = Math.max(1, ...top.map((row) => row.count));

  if (top.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
        Aucune écoute enregistrée pour le moment.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {top.map((row, index) => (
        <li key={row.show_title || index}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <p className="min-w-0 truncate">
              <span className="mr-2 text-xs font-semibold text-muted-foreground">
                {index + 1}.
              </span>
              {row.show_title || "Hors émission"}
            </p>
            <span className="shrink-0 text-xs font-semibold text-muted-foreground">
              {row.count} écoute{row.count > 1 ? "s" : ""}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full vr-grad"
              style={{ width: `${Math.round((row.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}