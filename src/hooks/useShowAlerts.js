import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { readAllPages } from "@/lib/paged-list";

/**
 * Émissions suivies par l'auditeur connecté : lecture, ajout, retrait.
 * Un visiteur non connecté est envoyé vers la connexion au premier appui.
 */
export default function useShowAlerts() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setAlerts([]);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    readAllPages((options) => base44.entities.ShowAlert.list(options))
      .then((rows) => {
        if (alive) setAlerts(rows || []);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [isAuthenticated]);

  const isFollowing = useCallback(
    (showId) => alerts.some((alert) => alert.show_id === showId),
    [alerts]
  );

  const toggle = useCallback(
    async (show) => {
      if (isLoadingAuth) return;
      if (!isAuthenticated) {
        navigateToLogin();
        return;
      }
      setBusyId(show.id);
      try {
        const existing = alerts.find((alert) => alert.show_id === show.id);
        if (existing) {
          await base44.entities.ShowAlert.delete(existing.id);
          setAlerts((prev) => prev.filter((alert) => alert.id !== existing.id));
        } else {
          const created = await base44.entities.ShowAlert.create({
            show_id: show.id,
            show_title: show.title,
          });
          setAlerts((prev) => [...prev, created]);
        }
      } finally {
        setBusyId(null);
      }
    },
    [alerts, isAuthenticated, isLoadingAuth, navigateToLogin]
  );

  return { alerts, isFollowing, toggle, busyId, loading };
}