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
    accent: "text-brand-forestLight",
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
    <div className="flex flex-col gap-2.5">
      {ACTIONS.map(({ to, label, hint, Icon, accent }) => (
        <Link
          key={to}
          to={to}
          className="flex items-center gap-3.5 rounded-[18px] border border-night-500 bg-night-800 p-3.5 transition-[border-color,box-shadow] duration-200 hover:border-night-300 hover:shadow-[0_10px_24px_-14px_#000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dove"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-night-600">
            <Icon className={`h-5 w-5 ${accent}`} />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm font-semibold text-cream">{label}</b>
            <small className="block text-xs text-cream/55">{hint}</small>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-cream/45" />
        </Link>
      ))}
    </div>
  );
}