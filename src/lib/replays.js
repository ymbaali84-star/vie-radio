const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Replays rattachés à une émission : même animateur, ou titre qui se recoupe. */
export function replaysForShow(replays, show) {
  const showHost = normalize(show?.host);
  const showTitle = normalize(show?.title);
  return (replays || []).filter((replay) => {
    if (replay.active === false) return false;
    const host = normalize(replay.host);
    const title = normalize(replay.title);
    const hostMatch = Boolean(showHost && host && (host.includes(showHost) || showHost.includes(host)));
    const titleMatch = Boolean(
      showTitle && title && (title.includes(showTitle) || showTitle.includes(title))
    );
    return hostMatch || titleMatch;
  });
}