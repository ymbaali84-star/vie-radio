import { useState } from "react";
import { Play, Pause, Loader2, Check, Radio, X, MessageSquare, Mic, Download } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";

const STATUS_STYLE = {
  en_attente: "bg-primary/15 text-brand-pink",
  validee: "bg-success/15 text-success",
  diffusee: "bg-foreground/10 text-foreground",
  refusee: "bg-danger/15 text-danger",
};

const STATUS_LABEL = {
  en_attente: "En attente",
  validee: "Validée",
  diffusee: "Diffusée",
  refusee: "Refusée",
};

export default function DedicationCard({ dedication, onModerate }) {
  const [loading, setLoading] = useState(false);
  const [audio, setAudio] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const toggleAudio = async () => {
    setError("");
    if (playing) {
      audio?.pause();
      setPlaying(false);
      return;
    }
    if (audio) {
      audio.play();
      setPlaying(true);
      return;
    }
    setLoading(true);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: dedication.audio_file_uri,
      });
      const next = new Audio(signed_url);
      next.onended = () => setPlaying(false);
      next.play();
      setAudio(next);
      setPlaying(true);
    } catch {
      setError("Lecture impossible pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  // Téléchargement du fichier d'origine, tel qu'enregistré par l'auditeur (aucune conversion).
  const downloadAudio = async () => {
    setError("");
    setDownloading(true);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: dedication.audio_file_uri,
        expires_in: 300,
      });
      const response = await fetch(signed_url);
      if (!response.ok) throw new Error("download");
      const blob = await response.blob();
      const extension = (dedication.audio_file_uri.split(".").pop() || "webm").toLowerCase();
      const who =
        (dedication.author_name || "dedicace")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .toLowerCase() || "dedicace";
      const stamp = new Date(dedication.created_date || Date.now()).toISOString().slice(0, 10);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `dedicace-${who}-${stamp}.${extension}`;
      link.target = "_blank";
      link.rel = "noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setError("Téléchargement impossible pour le moment.");
    } finally {
      setDownloading(false);
    }
  };

  const date = dedication.created_date
    ? new Date(dedication.created_date).toLocaleString("fr-FR", {
        timeZone: "UTC",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const isVoice = dedication.kind === "vocale";

  return (
    <article className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold">
            {isVoice ? <Mic className="h-3.5 w-3.5 text-brand-pink" /> : <MessageSquare className="h-3.5 w-3.5 text-brand-forest" />}
            {dedication.author_name}
            {dedication.city ? <span className="font-normal text-muted-foreground">· {dedication.city}</span> : null}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            Pour {dedication.recipient || "—"} · {date}
          </p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em]", STATUS_STYLE[dedication.status] || "bg-muted")}>
          {STATUS_LABEL[dedication.status] || dedication.status}
        </span>
      </div>

      {dedication.message && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
          {dedication.message}
        </p>
      )}

      {isVoice && dedication.audio_file_uri && (
        <div className="mt-3 flex items-stretch gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border border-border bg-muted/50 px-3 py-2.5 text-left text-sm font-medium"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-cream">
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : playing ? (
                <Pause className="h-3.5 w-3.5" fill="currentColor" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5" fill="currentColor" />
              )}
            </span>
            <span className="truncate">
              Note vocale{dedication.audio_duration ? ` · ${dedication.audio_duration}s` : ""}
            </span>
          </button>
          <button
            type="button"
            onClick={downloadAudio}
            disabled={downloading}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-muted/50 px-3 text-[13px] font-semibold text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Télécharger
          </button>
        </div>
      )}
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onModerate(dedication, "validee")}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-brand-forest px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Check className="h-3.5 w-3.5" /> Valider
        </button>
        <button
          type="button"
          onClick={() => onModerate(dedication, "diffusee")}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-foreground px-4 text-[13px] font-semibold text-background transition-opacity hover:opacity-90"
        >
          <Radio className="h-3.5 w-3.5" /> Diffusée
        </button>
        <button
          type="button"
          onClick={() => onModerate(dedication, "refusee")}
          className="flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-semibold text-muted-foreground transition-colors hover:border-brand-red/50 hover:text-brand-pink"
        >
          <X className="h-3.5 w-3.5" /> Refuser
        </button>
      </div>
    </article>
  );
}