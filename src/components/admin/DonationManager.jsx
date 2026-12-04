import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import DonationRow from "@/components/admin/DonationRow";
import { formatXof } from "@/lib/donation";
import { cn } from "@/lib/utils";

const FILTERS = [
{ key: "all", label: "Tous" },
{ key: "confirme", label: "Confirmés" },
{ key: "en_attente", label: "En attente" },
{ key: "echoue", label: "Échoués" },
{ key: "annule", label: "Annulés" }];


export default function DonationManager() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [page, totals] = await Promise.all([
      base44.entities.Donation.filter(
        filter === "all" ? {} : { status: filter },
        { sort: "-created_date", limit: 50 }
      ),
      base44.entities.Donation.aggregate({ query: {}, groupBy: "status", sum: ["amount"] })]
      );
      setRows(page?.items || []);
      setStats(totals?.rows || []);
    } catch {
      setError("Chargement des dons impossible.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmed = stats.find((row) => row.status === "confirme");
  const pending = stats.find((row) => row.status === "en_attente");

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Dons confirmés</p>
          <p className="mt-1 text-2xl font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{formatXof(confirmed?.sum_amount || 0)}</p>
          <p className="text-xs text-muted-foreground">{confirmed?.count || 0} don(s)</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">En attente</p>
          <p className="mt-1 text-2xl font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">{pending?.count || 0}</p>
          <p className="text-xs text-muted-foreground">Confirmation SasPay à venir</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="vr-scrollbar-none flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((item) =>
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              filter === item.key ?
              "border-transparent bg-foreground text-background" :
              "border-border bg-card text-muted-foreground hover:text-foreground"
            )}>
            
              {item.label}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-card disabled:opacity-60"
          aria-label="Actualiser">
          
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && rows.length === 0 &&
      <p className="rounded-2xl border border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          Aucun don pour ce filtre.
        </p>
      }

      <div className="space-y-3">
        {rows.map((donation) =>
        <DonationRow key={donation.id} donation={donation} />
        )}
      </div>

      <p className="rounded-2xl border border-border bg-muted/40 px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
        Notifications SasPay : https://my-vie-radio.base44.app/api/saspay/webhook — abonnez les
        événements transaction.success, transaction.failed et transaction.cancelled.
      </p>
    </div>);

}