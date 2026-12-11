import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

// Sept visuels au maximum dans le diaporama publicitaire de l'accueil.
const MAX_BANNERS = 7;

/**
 * Gestion des visuels publicitaires : import, remplacement, ordre, activation et
 * suppression. Chaque visuel s'affiche au format 600 × 200 px (ratio 3:1).
 */
export default function BannerManager() {
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const fileRef = useRef(null);
  const targetRef = useRef("");

  const load = useCallback(async () => {
    const page = await base44.entities.SponsorBanner.list({ sort: "sort_order" });
    setItems(page?.items || []);
  }, []);

  useEffect(() => {
    load().catch(() => setItems([]));
  }, [load]);

  const pick = (id) => {
    targetRef.current = id || "";
    fileRef.current?.click();
  };

  const upload = async (file) => {
    if (!file) return;
    const id = targetRef.current;
    setError("");
    setBusy(id || "new");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      if (id) {
        await base44.entities.SponsorBanner.update(id, { image_url: file_url });
      } else {
        await base44.entities.SponsorBanner.create({
          title: `Publicité ${(items?.length || 0) + 1}`,
          image_url: file_url,
          sort_order: (items?.length || 0) + 1,
          active: true,
        });
      }
      await load();
    } catch {
      setError("Import de l'image impossible. Réessayez avec un fichier JPG ou PNG.");
    } finally {
      setBusy("");
      targetRef.current = "";
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const patch = (id, data) => {
    setItems((prev) => (prev || []).map((item) => (item.id === id ? { ...item, ...data } : item)));
  };

  const save = async (id, data) => {
    patch(id, data);
    try {
      await base44.entities.SponsorBanner.update(id, data);
    } catch {
      setError("Enregistrement impossible.");
    }
  };

  // Réécrit l'ordre complet : 10, 20, 30… pour un classement fiable.
  const move = async (index, direction) => {
    const list = [...(items || [])];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    const ordered = list.map((item, position) => ({ ...item, sort_order: (position + 1) * 10 }));
    setItems(ordered);
    setBusy("order");
    try {
      await base44.entities.SponsorBanner.bulkUpdate(
        ordered.map((item) => ({ id: item.id, sort_order: item.sort_order }))
      );
    } catch {
      setError("Réorganisation impossible.");
    } finally {
      setBusy("");
    }
  };

  const remove = async (id) => {
    setBusy(id);
    setError("");
    try {
      await base44.entities.SponsorBanner.delete(id);
      setItems((prev) => (prev || []).filter((item) => item.id !== id));
      setConfirmId("");
    } catch {
      setError("Suppression impossible.");
    } finally {
      setBusy("");
    }
  };

  const total = items?.length || 0;
  const full = total >= MAX_BANNERS;

  return (
    <section className="space-y-4">
      <div className="rounded-[22px] bg-card p-4 ring-1 ring-border">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Diaporama publicitaire</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Les visuels défilent automatiquement sur l'accueil, toutes les 5 secondes.
              Format conseillé : 600 × 200 px (JPG ou PNG).
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-[11px] font-semibold tabular-nums text-muted-foreground">
            {total}/{MAX_BANNERS}
          </span>
        </div>

        <button
          type="button"
          onClick={() => pick("")}
          disabled={full || busy === "new"}
          className={cn(
            "mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border text-[13px] font-semibold",
            full ? "text-muted-foreground" : "text-foreground hover:border-brand-gold hover:text-brand-gold"
          )}
        >
          {busy === "new" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          {full ? `Maximum de ${MAX_BANNERS} visuels atteint` : "Ajouter un visuel"}
        </button>

        {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => upload(event.target.files?.[0])}
      />

      {items === null ? (
        <div className="flex items-center gap-2 rounded-[22px] bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
        </div>
      ) : total === 0 ? (
        <p className="rounded-[22px] bg-card p-4 text-center text-[13px] text-muted-foreground ring-1 ring-border">
          Aucun visuel pour le moment. Le visuel de la station reste affiché sur l'accueil.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={item.id} className="rounded-[22px] bg-card p-3 ring-1 ring-border">
              <div className="relative aspect-[3/1] overflow-hidden rounded-[14px] bg-muted ring-1 ring-border">
                {item.image_url ? (
                  <Image
                    src={item.image_url}
                    alt={item.title || "Visuel publicitaire"}
                    fittingType="fill"
                    className="h-full w-full"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center text-[12px] text-muted-foreground">
                    Image manquante
                  </span>
                )}
                {busy === item.id && (
                  <span className="absolute inset-0 grid place-items-center bg-brand-ink/60">
                    <Loader2 className="h-5 w-5 animate-spin text-brand-gold" />
                  </span>
                )}
                {item.active === false && (
                  <span className="absolute left-2 top-2 rounded-full bg-brand-ink/75 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                    Masqué
                  </span>
                )}
              </div>

              <input
                value={item.title || ""}
                onChange={(event) => patch(item.id, { title: event.target.value })}
                onBlur={(event) => save(item.id, { title: event.target.value })}
                placeholder="Nom de l'annonceur"
                aria-label="Nom de l'annonceur"
                className="mt-3 min-h-11 w-full rounded-xl bg-muted px-3 text-[13px] font-semibold text-foreground outline-none ring-1 ring-transparent focus:ring-brand-gold"
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <label className="flex min-h-11 items-center gap-2 text-[12px] text-muted-foreground">
                  <Switch
                    checked={item.active !== false}
                    onCheckedChange={(checked) => save(item.id, { active: checked })}
                  />
                  Visible
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || busy === "order"}
                    aria-label="Monter ce visuel"
                    className="grid h-11 w-11 place-items-center rounded-xl text-muted-foreground ring-1 ring-border disabled:opacity-35"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === total - 1 || busy === "order"}
                    aria-label="Descendre ce visuel"
                    className="grid h-11 w-11 place-items-center rounded-xl text-muted-foreground ring-1 ring-border disabled:opacity-35"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => pick(item.id)}
                    disabled={Boolean(busy)}
                    className="min-h-11 rounded-xl px-3 text-[12px] font-semibold text-foreground ring-1 ring-border disabled:opacity-35"
                  >
                    Remplacer
                  </button>
                  {confirmId === item.id ? (
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="min-h-11 rounded-xl bg-destructive px-3 text-[12px] font-semibold text-destructive-foreground"
                    >
                      Confirmer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(item.id)}
                      aria-label="Supprimer ce visuel"
                      className="grid h-11 w-11 place-items-center rounded-xl text-destructive ring-1 ring-border"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}