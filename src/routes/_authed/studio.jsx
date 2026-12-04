import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Inbox, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PullToRefresh from "@/components/PullToRefresh";
import { useAuth } from "@/lib/AuthContext";
import { StudioDenied } from "@/components/studio/StudioShell";
import DedicationCard from "@/components/studio/DedicationCard";
import DedicationFilters from "@/components/studio/DedicationFilters";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/studio")({
  head: () => ({ meta: [{ title: "Studio — dédicaces VIE RADIO" }] }),
  component: StudioPage
});

const TABS = [
{ key: "en_attente", label: "En attente" },
{ key: "validee", label: "Validées" },
{ key: "diffusee", label: "Diffusées" },
{ key: "refusee", label: "Refusées" },
{ key: "toutes", label: "Toutes" }];


function StudioPage() {
  const { user, isLoadingAuth } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("en_attente");
  const [kind, setKind] = useState("toutes");
  const [sort, setSort] = useState("recent");

  const load = useCallback(
    () =>
    base44.entities.Dedication.list({ sort: "-created_date", limit: 100 }).then((page) =>
    setItems(page?.items || [])
    ),
    []
  );

  useEffect(() => {
    if (!user) return;
    load().finally(() => setLoading(false));

    const unsubscribe = base44.entities.Dedication.subscribe((event) => {
      if (event.type === "create") setItems((prev) => [event.data, ...prev]);
      if (event.type === "update")
      setItems((prev) => prev.map((item) => item.id === event.data.id ? event.data : item));
      if (event.type === "delete")
      setItems((prev) => prev.filter((item) => item.id !== event.data.id));
    });
    return unsubscribe;
  }, [user, load]);

  const moderate = async (dedication, status) => {
    const previousStatus = dedication.status;
    setItems((prev) =>
    prev.map((item) => item.id === dedication.id ? { ...item, status } : item)
    );
    try {
      await base44.entities.Dedication.update(dedication.id, { status });
    } catch {
      setItems((prev) =>
      prev.map((item) => item.id === dedication.id ? { ...item, status: previousStatus } : item)
      );
      toast.error("Modification impossible. Le statut précédent est rétabli.");
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="grid h-48 place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-pink" />
      </div>);

  }
  if (user?.role !== "admin") return <StudioDenied />;

  const visible = (tab === "toutes" ? items : items.filter((item) => item.status === tab)).
  filter((item) => kind === "toutes" || item.kind === kind).
  slice().
  sort((a, b) => {
    const first = new Date(a.created_date).getTime() || 0;
    const second = new Date(b.created_date).getTime() || 0;
    return sort === "recent" ? second - first : first - second;
  });
  const count = (key) =>
  key === "toutes" ? items.length : items.filter((item) => item.status === key).length;

  return (
    <PullToRefresh onRefresh={load} className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Tableau de bord animateur
        </p>
        <h1 className="mt-1 flex items-center gap-2 font-semibold text-lg [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
          Dédicaces reçues
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-forest/15 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-brand-forest [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">
            <span className="vr-dot h-1.5 w-1.5 rounded-full bg-brand-forest" /> Temps réel
          </span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Écoutez, modérez et validez les messages à diffuser à l'antenne. Les nouvelles dédicaces
          arrivent en temps réel.
        </p>
      </header>

      <div className="vr-scrollbar-none flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ key, label }) =>
        <button
          key={key}
          type="button"
          onClick={() => setTab(key)}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]",
            tab === key ?
            "border-transparent bg-foreground text-background" :
            "border-border bg-card text-muted-foreground hover:text-foreground"
          )}>
          
            {label}
            <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-xs",
              tab === key ? "bg-background/20 text-background" : "bg-muted text-foreground/60"
            )}>
            
              {count(key)}
            </span>
          </button>
        )}
      </div>

      <DedicationFilters
        kind={kind}
        onKindChange={setKind}
        sort={sort}
        onSortChange={setSort} />
      

      {loading ?
      <div className="h-40 animate-pulse rounded-2xl bg-muted" /> :
      visible.length === 0 ?
      <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Inbox className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">Aucune dédicace dans cette catégorie.</p>
        </div> :

      <div className="grid gap-3 lg:grid-cols-2">
          {visible.map((dedication) =>
        <DedicationCard key={dedication.id} dedication={dedication} onModerate={moderate} />
        )}
        </div>
      }
    </PullToRefresh>);

}