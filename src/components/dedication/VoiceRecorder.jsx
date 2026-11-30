import { useEffect, useRef, useState } from "react";
import { Mic, Square, RotateCcw, Play, Pause, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const MIN_SECONDS = 15;
const MAX_SECONDS = 30;

export default function VoiceRecorder({ onChange, disabled }) {
  const [state, setState] = useState("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [listening, setListening] = useState(false);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const secondsRef = useRef(0);

  const cleanupStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => {
      window.clearInterval(timerRef.current);
      cleanupStream();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state === "recording" && seconds >= MAX_SECONDS) stopRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, state]);

  const stopRecording = () => {
    window.clearInterval(timerRef.current);
    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") recorder.stop();
    setState("processing");
  };

  const startRecording = async () => {
    setError("");
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "L'enregistrement audio n'est pas disponible sur cet appareil. Utilisez la dédicace écrite."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        cleanupStream();
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(blob));
        setState("ready");
        onChange({ blob, duration: secondsRef.current });
      };

      recorder.start();
      secondsRef.current = 0;
      setSeconds(0);
      setState("recording");
      timerRef.current = window.setInterval(
        () =>
          setSeconds((s) => {
            secondsRef.current = s + 1;
            return s + 1;
          }),
        1000
      );
    } catch {
      setError("Impossible d'accéder au micro. Autorisez le microphone puis réessayez.");
      setState("idle");
      cleanupStream();
    }
  };

  const reset = () => {
    audioRef.current?.pause();
    setListening(false);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setSeconds(0);
    secondsRef.current = 0;
    setState("idle");
    onChange(null);
  };

  const togglePreview = () => {
    if (!previewUrl) return;
    if (listening) {
      audioRef.current?.pause();
      setListening(false);
      return;
    }
    const audio = audioRef.current || new Audio(previewUrl);
    audioRef.current = audio;
    audio.onended = () => setListening(false);
    audio.play().catch(() => setListening(false));
    setListening(true);
  };

  const tooShort = state === "ready" && seconds < MIN_SECONDS;

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid h-11 w-11 place-items-center rounded-full",
              state === "recording" ? "bg-brand-red text-brand-ink" : "bg-muted text-foreground/70"
            )}
          >
            {state === "recording" ? (
              <Mic className="h-5 w-5 animate-pulse" />
            ) : state === "processing" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold">
              {state === "recording"
                ? "Enregistrement…"
                : state === "ready"
                  ? "Note vocale prête"
                  : "Dédicace vocale"}
            </p>
            <p className="text-xs text-muted-foreground">
              {state === "recording" || state === "ready"
                ? `${seconds}s / ${MAX_SECONDS}s — minimum ${MIN_SECONDS}s`
                : `Entre ${MIN_SECONDS} et ${MAX_SECONDS} secondes`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {state === "ready" && (
            <button
              type="button"
              onClick={togglePreview}
              className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground/70 hover:text-foreground"
              aria-label="Écouter l'enregistrement"
            >
              {listening ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          )}
          {state === "ready" ? (
            <button
              type="button"
              onClick={reset}
              className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground/70 hover:text-foreground"
              aria-label="Recommencer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          ) : state === "recording" ? (
            <button
              type="button"
              onClick={stopRecording}
              className="flex items-center gap-2 rounded-full bg-brand-red px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-ink"
            >
              <Square className="h-3.5 w-3.5" fill="currentColor" /> Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={startRecording}
              disabled={disabled || state === "processing"}
              className="flex items-center gap-2 rounded-full vr-grad px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-ink disabled:opacity-40"
            >
              <Mic className="h-3.5 w-3.5" /> Enregistrer
            </button>
          )}
        </div>
      </div>

      {state === "recording" && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-brand-red transition-all duration-1000"
            style={{ width: `${Math.min((seconds / MAX_SECONDS) * 100, 100)}%` }}
          />
        </div>
      )}

      {tooShort && (
        <p className="mt-3 text-xs text-destructive">
          Enregistrez au moins {MIN_SECONDS} secondes pour que votre message soit diffusé.
        </p>
      )}
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}