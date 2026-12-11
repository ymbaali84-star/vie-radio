import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { DAY_LABELS } from "@/lib/schedule";

function blankValue(field) {
  if (field.type === "switch") return true;
  if (field.type === "number") return 0;
  if (field.type === "days") return [];
  return "";
}

export default function EntityManager({ entity, title, description, fields, defaults = {}, meta }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState("");

  // Background refetch: no spinner, so optimistic changes stay on screen.
  const refetch = () =>
    entity
      .list({ sort: "-created_date", limit: 200 })
      .then((page) => setItems(page?.items || []))
      .catch(() => {});

  const load = () => {
    setLoading(true);
    refetch().finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    const base = {};
    fields.forEach((f) => {
      base[f.name] = f.name in defaults ? defaults[f.name] : blankValue(f);
    });
    setError("");
    setForm(base);
  };

  const openEdit = (item) => {
    const base = {};
    fields.forEach((f) => {
      base[f.name] = item[f.name] ?? blankValue(f);
    });
    setError("");
    setForm({ ...base, id: item.id });
  };

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const upload = async (name, file) => {
    if (!file) return;
    setUploading(name);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set(name, file_url);
    } catch {
      setError("Import du fichier impossible.");
    } finally {
      setUploading("");
    }
  };

  const save = async (event) => {
    event.preventDefault();
    const missing = fields.find(
      (f) => f.required && !String(form[f.name] ?? "").trim()
    );
    if (missing) {
      setError(`Renseignez « ${missing.label} ».`);
      return;
    }
    const payload = {};
    fields.forEach((f) => {
      const value = form[f.name];
      payload[f.name] = f.type === "number" ? Number(value || 0) : value;
    });

    // Show the change at once, then confirm it with the server; a failure restores the list.
    const editingId = form.id;
    const previous = items;
    const optimistic = editingId
      ? { ...previous.find((item) => item.id === editingId), ...payload }
      : { ...payload, id: `optimiste-${Date.now()}` };

    setItems((prev) =>
      editingId
        ? prev.map((item) => (item.id === editingId ? optimistic : item))
        : [optimistic, ...prev]
    );
    setForm(null);
    setSaving(true);
    setError("");

    try {
      if (editingId) await entity.update(editingId, payload);
      else await entity.create(payload);
      refetch();
    } catch {
      setItems(previous);
      toast.error("Enregistrement impossible. Les modifications ont été annulées.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Supprimer « ${item.title || "cet élément"} » ?`)) return;
    const previous = items;
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
    try {
      await entity.delete(item.id);
      refetch();
    } catch {
      setItems(previous);
      toast.error("Suppression impossible. L'élément a été restauré.");
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        <button
          type="button"
          onClick={openNew}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background"
        >
          <Plus className="h-3.5 w-3.5" /> Ajouter
        </button>
      </div>

      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          Aucun élément pour le moment.
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {[item.host, item.start_time && `${item.start_time} — ${item.end_time}`, item.description, meta?.(item)]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </p>
              </div>
              {item.active === false && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Masqué
                </span>
              )}
              <button
                type="button"
                onClick={() => openEdit(item)}
                aria-label="Modifier"
                className="grid h-11 w-11 place-items-center rounded-full border border-border text-foreground/60 hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label="Supprimer"
                className="grid h-11 w-11 place-items-center rounded-full border border-border text-foreground/60 hover:bg-muted hover:text-brand-pink"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={Boolean(form)} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {form?.id ? "Modifier" : "Ajouter"} — {title}
            </DialogTitle>
          </DialogHeader>

          {form && (
            <form onSubmit={save} className="space-y-4">
              {fields.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <Label htmlFor={field.name}>{field.label}</Label>

                  {field.type === "textarea" ? (
                    <Textarea
                      id={field.name}
                      rows={3}
                      value={form[field.name] || ""}
                      onChange={(e) => set(field.name, e.target.value)}
                    />
                  ) : field.type === "switch" ? (
                    <div className="flex items-center gap-2">
                      <Switch
                        id={field.name}
                        checked={form[field.name] !== false}
                        onCheckedChange={(value) => set(field.name, value)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {form[field.name] !== false ? "Visible" : "Masqué"}
                      </span>
                    </div>
                  ) : field.type === "days" ? (
                    <div className="flex flex-wrap gap-1.5">
                      {DAY_LABELS.map(({ key, label }) => {
                        const active = (form[field.name] || []).includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              const current = form[field.name] || [];
                              set(
                                field.name,
                                active ? current.filter((d) => d !== key) : [...current, key]
                              );
                            }}
                            className={cn(
                              "min-h-11 rounded-full border px-3 text-xs font-medium transition-colors",
                              active
                                ? "border-transparent bg-foreground text-background"
                                : "border-border text-muted-foreground"
                            )}
                          >
                            {label.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  ) : field.type === "image" || field.type === "audio" ? (
                    <div className="flex gap-2">
                      <Input
                        id={field.name}
                        value={form[field.name] || ""}
                        onChange={(e) => set(field.name, e.target.value)}
                        placeholder="https://…"
                      />
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium text-muted-foreground hover:text-foreground">
                        {uploading === field.name ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <input
                          type="file"
                          accept={field.type === "audio" ? "audio/*" : "image/*"}
                          className="hidden"
                          onChange={(e) => upload(field.name, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type === "number" ? "number" : field.type === "time" ? "time" : field.type === "date" ? "date" : "text"}
                      value={form[field.name] ?? ""}
                      onChange={(e) => set(field.name, e.target.value)}
                    />
                  )}

                  {field.hint && (
                    <p className="text-xs leading-relaxed text-muted-foreground">{field.hint}</p>
                  )}
                </div>
              ))}

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForm(null)}
                  className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-full bg-brand-red px-5 py-2 text-sm font-semibold text-brand-ink hover:opacity-90 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Enregistrer
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}