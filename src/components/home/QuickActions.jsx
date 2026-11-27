import { Link } from "@tanstack/react-router";
import { CalendarDays, MessageSquare, Heart, ArrowUpRight } from "lucide-react";

const ACTIONS = [
  {
    to: "/dedicaces",
    label: "Envoyer une dédicace",
    hint: "Écrite ou vocale",
    Icon: MessageSquare,
    accent: "text-brand-red",
  },
  {
    to: "/programmes",
    label: "Grille des programmes",
    hint: "Qui est à l'antenne",
    Icon: CalendarDays,
    accent: "text-brand-forest",
  },
  {
    to: "/soutenir",
    label: "Soutenir la radio",
    hint: "Faire un don",
    Icon: Heart,
    accent: "text-brand-gold",
  },
];

export default function QuickActions() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {ACTIONS.map(({ to, label, hint, Icon, accent }) => (
        <Link
          key={to}
          to={to}
          className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-lg"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-muted">
            <Icon className={`h-5 w-5 ${accent}`} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">{label}</span>
            <span className="block text-xs text-muted-foreground">{hint}</span>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      ))}
    </div>
  );
}