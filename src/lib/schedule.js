export const DAY_KEYS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];

export const DAY_LABELS = [
  { key: "lun", label: "Lundi" },
  { key: "mar", label: "Mardi" },
  { key: "mer", label: "Mercredi" },
  { key: "jeu", label: "Jeudi" },
  { key: "ven", label: "Vendredi" },
  { key: "sam", label: "Samedi" },
  { key: "dim", label: "Dimanche" },
];

/** "07:30" -> 450 (minutes) */
export function toMinutes(value) {
  if (!value || typeof value !== "string") return null;
  const [h, m] = value.split(":");
  const hours = Number(h);
  const minutes = Number(m || 0);
  if (Number.isNaN(hours)) return null;
  return hours * 60 + (Number.isNaN(minutes) ? 0 : minutes);
}

/** Heure locale de la station (Abidjan = UTC). */
export function stationNow(date = new Date()) {
  return {
    dayKey: DAY_KEYS[date.getUTCDay()],
    minutes: date.getUTCHours() * 60 + date.getUTCMinutes(),
  };
}

export function showOnAir(shows, date = new Date()) {
  const { dayKey, minutes } = stationNow(date);
  return (
    shows.find((show) => {
      if (show.active === false) return false;
      if (!Array.isArray(show.days) || !show.days.includes(dayKey)) return false;
      const start = toMinutes(show.start_time);
      let end = toMinutes(show.end_time);
      if (start === null || end === null) return false;
      if (end <= start) end += 24 * 60;
      const now = minutes < start && end > 24 * 60 ? minutes + 24 * 60 : minutes;
      return now >= start && now < end;
    }) || null
  );
}

export function showsForDay(shows, dayKey) {
  return shows
    .filter((show) => show.active !== false && Array.isArray(show.days) && show.days.includes(dayKey))
    .sort((a, b) => (toMinutes(a.start_time) ?? 0) - (toMinutes(b.start_time) ?? 0));
}

export function todayKey(date = new Date()) {
  return DAY_KEYS[date.getUTCDay()];
}

/** Prochain créneau d'une émission : { dayLabel, time, offset } ou null. */
export function nextBroadcast(show, date = new Date()) {
  const start = toMinutes(show?.start_time);
  const days = Array.isArray(show?.days) ? show.days : [];
  if (start === null || days.length === 0) return null;
  const { dayKey, minutes } = stationNow(date);
  const todayIndex = DAY_KEYS.indexOf(dayKey);
  for (let offset = 0; offset < 7; offset += 1) {
    const key = DAY_KEYS[(todayIndex + offset) % DAY_KEYS.length];
    if (!days.includes(key)) continue;
    if (offset === 0 && start <= minutes) continue;
    const dayLabel =
      offset === 0
        ? "Aujourd'hui"
        : offset === 1
          ? "Demain"
          : DAY_LABELS.find((day) => day.key === key)?.label;
    return { dayLabel, time: show.start_time, offset };
  }
  return null;
}