import { Link } from "@tanstack/react-router";
import { Loader2, Pause, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { usePlayer } from "@/components/player/PlayerProvider";

const FALLBACK_IMAGE =
  "https://media.base44.com/images/public/6b08b142ae9a2111d6c30b2a/bd196bf87d8384d14aa8f050165527f7_generated_8c4ec2f8.jpg";

export default function FeatureCard({ show }) {
  const { playing, buffering, toggle } = usePlayer();
  const title = show?.title || "VIE RADIO en direct";
  const host = show?.host || "24h/24 sur 97.1 FM";

  return (
    <div className="overflow-hidden rounded-[28px] bg-card p-2.5 shadow-[0_30px_60px_-40px_rgba(24,26,48,0.85)] ring-1 ring-border vr-rise vr-hover [animation-delay:0.1s]">
      <div className="relative overflow-hidden rounded-[22px]">
        <Image
          src={show?.image_url || FALLBACK_IMAGE}
          alt={title}
          className="aspect-[4/3] w-full"
          fittingType="fill"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-pink backdrop-blur">
          En direct
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Mettre en pause" : "Écouter le direct"}
          className="absolute bottom-3 right-3 grid h-12 w-12 place-items-center rounded-full vr-grad text-brand-ink shadow-[0_16px_30px_-14px_rgba(201,147,26,0.85)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink"
        >
          {buffering && !playing ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : playing ? (
            <Pause className="h-5 w-5" fill="currentColor" />
          ) : (
            <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
          )}
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-3.5">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-foreground">{title}</p>
          <p className="truncate text-xs text-muted-foreground">{host}</p>
        </div>
        <Link
          to="/lecteur"
          className="shrink-0 text-[11px] font-semibold text-brand-pink transition-colors hover:underline"
        >
          Lecteur
        </Link>
      </div>
    </div>
  );
}