import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { DAY_LABELS, showOnAir, showsForDay, toMinutes, todayKey } from "@/lib/schedule";

const HOUR_PX = 56;
const COL_MIN = 74;

/** Place les émissions d'une journée et répartit les chevauchements en colonnes. */
function layoutDay(shows) {
  const entries = shows
    .map((show) => {
      const start = toMinutes(show.start_time);
      const rawEnd = toMinutes(show.end_time);
      if (start === null || rawEnd === null) return null;
      const end = rawEnd <= start ? rawEnd + 24 * 60 : rawEnd;
      return { show, start, end, col: 0, cols: 1 };
    })
    .filter(Boolean)
    .sort((a, b) => a.start - b.start);

  let cluster = [];
  let clusterEnd = -1;
  const flush = () => {
    if (!cluster.length) return;
    const cols = Math.max(...cluster.map((entry) => entry.col)) + 1;
    cluster.forEach((entry) => {
      entry.cols = cols;
    });
    cluster = [];
    clusterEnd = -1;
  };

  entries.forEach((entry) => {
    if (entry.start >= clusterEnd) flush();
    const used = new Set(
      cluster.filter((other) => other.end > entry.start).map((other) => other.col)
    );
    let col = 0;
    while (used.has(col)) col += 1;
    entry.col = col;
    cluster.push(entry);
    clusterEnd = Math.max(clusterEnd, entry.end);
  });
  flush();

  return entries;
}

/** Planning complet de la semaine : colonnes par jour, blocs positionnés par heure. */
export default function WeekCalendar({ shows }) {
  const scrollerRef = useRef(null);
  const [today] = useState(() => todayKey());
  const onAir = useMemo(() => showOnAir(shows), [shows]);

  const days = useMemo(
    () => DAY_LABELS.map((day) => ({ ...day, entries: layoutDay(showsForDay(shows, day.key)) })),
    [shows]
  );

  const { startHour, endHour } = useMemo(() => {
    const starts = [];
    const ends = [];
    days.forEach((day) =>
      day.entries.forEach((entry) => {
        starts.push(entry.start);
        ends.push(entry.end);
      })
    );
    if (!starts.length) return { startHour: 6, endHour: 23 };
    const first = Math.max(0, Math.floor(Math.min(...starts) / 60));
    const last = Math.min(24, Math.ceil(Math.max(...ends) / 60));
    return { startHour: first, endHour: Math.max(first + 2, last) };
  }, [days]);

  const hours = useMemo(
    () => Array.from({ length: endHour - startHour }, (_, index) => startHour + index),
    [startHour, endHour]
  );
  const totalHeight = hours.length * HOUR_PX;

  // Ouvre le tableau sur le jour courant.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const index = DAY_LABELS.findIndex((day) => day.key === today);
    if (index > 0) el.scrollLeft = Math.max(0, index * COL_MIN - 44);
  }, [today]);

  if (!days.some((day) => day.entries.length)) {
    return (
      <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
        Aucune émission programmée cette semaine. Le direct continue.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground sm:hidden">
        Faites glisser le tableau pour voir toute la semaine.
      </p>

      <div
        ref={scrollerRef}
        className="vr-scrollbar-none overflow-x-auto rounded-2xl border border-border bg-card"
      >
        <div style={{ minWidth: 40 + COL_MIN * 7 }}>
          <div className="flex border-b border-border">
            <div className="shrink-0" style={{ width: 40 }} />
            {days.map((day) => (
              <div
                key={day.key}
                className={cn(
                  "shrink-0 border-l border-border px-1 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.1em]",
                  day.key === today ? "text-brand-gold" : "text-muted-foreground"
                )}
                style={{ width: COL_MIN }}
              >
                {day.label.slice(0, 3)}
              </div>
            ))}
          </div>

          <div className="flex">
            <div className="relative shrink-0" style={{ width: 40, height: totalHeight }}>
              {hours.map((hour) => (
                <span
                  key={hour}
                  className="absolute right-1.5 text-[10px] text-muted-foreground"
                  style={{ top: (hour - startHour) * HOUR_PX - 6 }}
                >
                  {String(hour).padStart(2, "0")}h
                </span>
              ))}
            </div>

            {days.map((day) => (
              <div
                key={day.key}
                className={cn(
                  "relative shrink-0 overflow-hidden border-l border-border",
                  day.key === today && "bg-brand-gold/5"
                )}
                style={{ width: COL_MIN, height: totalHeight }}
              >
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="absolute inset-x-0 border-t border-border/40"
                    style={{ top: (hour - startHour) * HOUR_PX }}
                  />
                ))}

                {day.entries.map((entry) => {
                  const live = onAir?.id === entry.show.id;
                  return (
                    <Link
                      key={entry.show.id}
                      to="/programmes/$showId"
                      params={{ showId: entry.show.id }}
                      className={cn(
                        "absolute overflow-hidden rounded-md border px-1.5 py-1 text-[10px] leading-tight transition-colors",
                        live
                          ? "border-brand-gold bg-brand-gold/25 text-foreground"
                          : "border-brand-gold/35 bg-brand-gold/10 text-foreground/90 hover:bg-brand-gold/20"
                      )}
                      style={{
                        top: ((entry.start - startHour * 60) / 60) * HOUR_PX + 1,
                        height: Math.max(((entry.end - entry.start) / 60) * HOUR_PX - 3, 24),
                        left: `calc(${(entry.col / entry.cols) * 100}% + 2px)`,
                        width: `calc(${100 / entry.cols}% - 4px)`,
                      }}
                    >
                      <span className="block font-semibold">{entry.show.start_time}</span>
                      <span className="mt-0.5 block line-clamp-2">{entry.show.title}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}