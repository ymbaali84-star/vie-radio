import { Bell, BellRing } from "lucide-react";
import { cn } from "@/lib/utils";

/** Cloche d'abonnement : être alerté dès que cette émission démarre. */
export default function ShowAlertButton({ label, active, busy, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? `Désactiver l'alerte pour ${label}` : `M'alerter au démarrage de ${label}`}
      title={active ? "Alerte activée" : "M'alerter quand cette émission démarre"}
      className={cn(
        "grid h-11 w-11 shrink-0 place-items-center self-start rounded-full border transition-colors",
        active
          ? "border-transparent vr-grad text-brand-ink"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
        busy && "opacity-60"
      )}
    >
      {active ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
    </button>
  );
}