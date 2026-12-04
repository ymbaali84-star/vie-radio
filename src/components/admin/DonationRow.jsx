import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { STATUS_LABELS, formatXof } from "@/lib/donation";

const TONE = {
  en_attente: { Icon: Clock, className: "bg-primary/10 text-primary ring-primary/25" },
  confirme: { Icon: CheckCircle2, className: "bg-brand-forest/10 text-brand-forest ring-brand-forest/25" },
  echoue: { Icon: XCircle, className: "bg-destructive/10 text-destructive ring-destructive/25" },
  annule: { Icon: XCircle, className: "bg-muted text-muted-foreground ring-border" }
};

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function DonationRow({ donation }) {
  const tone = TONE[donation.status] || TONE.en_attente;
  const { Icon } = tone;

  return (
    <article className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{donation.donor_name || "Donateur anonyme"}</p>
          <p className="truncate text-xs text-muted-foreground">{donation.donor_email || "—"}</p>
        </div>
        <p className="shrink-0 text-lg font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{formatXof(donation.amount)}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ring-1 ${tone.className}`}>
          <Icon className="h-3.5 w-3.5" />
          {STATUS_LABELS[donation.status] || STATUS_LABELS.en_attente}
        </span>
        <span className="text-muted-foreground">{formatDate(donation.created_date)}</span>
        {donation.network && <span className="text-muted-foreground">· {donation.network}</span>}
      </div>

      {donation.message &&
      <p className="mt-3 rounded-xl bg-muted/50 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          « {donation.message} »
        </p>
      }

      <p className="mt-3 font-mono text-[11px] text-muted-foreground">{donation.reference}</p>
    </article>);

}