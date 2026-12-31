import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Radio } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { loadShows } from "@/lib/catalog";
import { readAllPages } from "@/lib/paged-list";
import { showOnAir, stationNow, toMinutes, todayKey } from "@/lib/schedule";

const STORAGE_KEY = "vr:last-announced-show";
const CHECK_MS = 30 * 1000;
const RELOAD_MS = 5 * 60 * 1000;
const GRACE_MINUTES = 3;

/** Clé unique d'une émission sur une journée (elle change à chaque nouveau créneau). */
function showKey(show, now) {
  if (!show) return null;
  return `${show.id || show.title}-${todayKey(now)}-${show.start_time || ""}`;
}

/** L'émission vient-elle de commencer (utile à l'ouverture de l'app) ? */
function startedRecently(show, now) {
  const start = toMinutes(show.start_time);
  if (start === null) return false;
  const { minutes } = stationNow(now);
  const elapsed = minutes >= start ? minutes - start : minutes + 24 * 60 - start;
  return elapsed <= GRACE_MINUTES;
}

/**
 * Prévient l'auditeur dès qu'une nouvelle émission prend l'antenne.
 * Un auditeur connecté qui a des favoris n'est prévenu que pour ceux-ci ; sinon
 * toutes les émissions sont annoncées. La grille est relue régulièrement, l'heure
 * courante comparée toutes les 30 s, et l'annonce n'est faite qu'une fois par
 * émission (même après un rechargement).
 */
export default function ShowStartNotifier() {
  const navigate = useNavigate();
  const showsRef = useRef([]);
  const favouritesRef = useRef(new Set());
  const lastKeyRef = useRef(null);

  useEffect(() => {
    let alive = true;

    const announce = (show) => {
      toast(show.title, {
        description: show.host ? `Nouvelle émission — avec ${show.host}` : "Nouvelle émission à l'antenne",
        icon: <Radio className="h-4 w-4 text-brand-pink" />,
        duration: 12000,
        action: { label: "Écouter", onClick: () => navigate({ to: "/lecteur" }) },
      });
    };

    const check = () => {
      if (!alive) return;
      const now = new Date();
      const current = showOnAir(showsRef.current, now);
      const key = showKey(current, now);
      if (!key || key === lastKeyRef.current) return;

      lastKeyRef.current = key;
      try {
        window.localStorage.setItem(STORAGE_KEY, key);
      } catch {
        /* stockage indisponible */
      }
      const favourites = favouritesRef.current;
      if (favourites.size > 0 && !favourites.has(current?.id)) return;
      if (startedRecently(current, now)) announce(current);
    };

    const load = () =>
      Promise.all([
        loadShows(true),
        readAllPages((options) => base44.entities.ShowAlert.list(options)).catch(() => []),
      ])
        .then(([rows, alerts]) => {
          if (!alive) return;
          showsRef.current = rows || [];
          favouritesRef.current = new Set((alerts || []).map((alert) => alert.show_id));
          check();
        })
        .catch(() => {});

    try {
      lastKeyRef.current = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      lastKeyRef.current = null;
    }

    load();
    const reload = window.setInterval(load, RELOAD_MS);
    const tick = window.setInterval(check, CHECK_MS);

    return () => {
      alive = false;
      window.clearInterval(reload);
      window.clearInterval(tick);
    };
  }, [navigate]);

  return null;
}