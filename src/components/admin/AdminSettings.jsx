import { useEffect, useState } from "react";
import { Loader2, Save, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const FIELDS = [
{
  name: "stream_url_high",
  label: "Flux haute qualité (Wi-Fi)",
  placeholder: "https://exemple.com/vieradio-128.mp3",
  hint: "Adresse du flux Icecast / Shoutcast / HLS de la radio."
},
{
  name: "stream_url_low",
  label: "Flux économie de données (4G/3G)",
  placeholder: "https://exemple.com/vieradio-64.mp3",
  hint: "Facultatif : utilisé quand l'auditeur choisit « Éco »."
},
{
  name: "donation_url",
  label: "Lien de don externe",
  placeholder: "https://pay.wave.com/m/…",
  hint: "Lien marchand Wave, CinetPay, PayDunya ou page de don. Il s'ouvre dans le navigateur du téléphone."
},
{
  name: "donation_note",
  label: "Message de la page de don",
  type: "textarea",
  hint: "Texte affiché au-dessus du bouton de don."
},
{
  name: "app_apk_url",
  label: "Fichier APK (Android)",
  placeholder: "https://…/my-vie-radio.apk",
  hint: "Lien direct vers le fichier APK (ou lien de partage Google Drive). Le fichier doit être accessible à tous, sinon le bouton ne peut pas le télécharger."
},
{
  name: "app_store_url",
  label: "Fiche App Store (iPhone)",
  placeholder: "https://apps.apple.com/…",
  hint: "Lien officiel de l'application sur l'App Store."
},
{ name: "facebook_url", label: "Page Facebook", placeholder: "https://facebook.com/…" },
{ name: "tiktok_url", label: "Compte TikTok", placeholder: "https://tiktok.com/@…" },
{ name: "youtube_url", label: "Chaîne YouTube", placeholder: "https://youtube.com/@…" },
{ name: "instagram_url", label: "Compte Instagram", placeholder: "https://instagram.com/…" }];


export default function AdminSettings() {
  const { refreshStation } = usePlayer();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    base44.entities.StationConfig.list().
    then((rows) => {
      const config = rows?.[0] || {};
      const base = { id: config.id };
      FIELDS.forEach((field) => {
        base[field.name] = config[field.name] || "";
      });
      setForm(base);
    }).
    catch(() => setError("Chargement des réglages impossible."));
  }, []);

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {};
      FIELDS.forEach((field) => {
        payload[field.name] = (form[field.name] || "").trim();
      });
      if (form.id) await base44.entities.StationConfig.update(form.id, payload);else
      {
        const created = await base44.entities.StationConfig.create(payload);
        setForm((prev) => ({ ...prev, id: created.id }));
      }
      refreshStation();
      toast.success("Réglages enregistrés");
    } catch {
      setError("Enregistrement impossible. Vérifiez les droits de votre compte.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="grid h-40 place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-pink" />
      </div>);

  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif]">Flux et liens de la radio</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ces valeurs alimentent le lecteur en direct, le bouton de don et les réseaux sociaux de
          l'application.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) =>
        <div
          key={field.name}
          className={field.type === "textarea" || field.name === "stream_url_high" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
          
            <Label htmlFor={field.name}>{field.label}</Label>
            {field.type === "textarea" ?
          <Textarea
            id={field.name}
            rows={3}
            value={form[field.name]}
            onChange={(e) => set(field.name, e.target.value)} /> :


          <Input
            id={field.name}
            value={form[field.name]}
            onChange={(e) => set(field.name, e.target.value)}
            placeholder={field.placeholder} />

          }
            {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-brand-ink hover:opacity-90 disabled:opacity-60">
          
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Enregistrer
        </button>
        <a
          href="https://vieradio.com/"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          
          Voir le site officiel <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </form>);

}