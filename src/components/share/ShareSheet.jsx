import { useEffect, useState } from "react";
import { Copy, Facebook, Mail, MessageCircle, Send, Share2, Twitter } from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { STATION } from "@/lib/brand";

const ROW =
  "flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-muted active:bg-muted";
const BADGE = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-muted text-foreground";

/** Feuille d'options de partage du direct (WhatsApp, Facebook, X, Telegram, e-mail, lien). */
export default function ShareSheet({ open, onOpenChange }) {
  const [url, setUrl] = useState("");
  const [canNative, setCanNative] = useState(false);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (open) setUrl(window.location.href);
  }, [open]);

  const text = `Écoutez ${STATION.name} ${STATION.frequency} en direct`;
  const enc = encodeURIComponent;

  const close = () => onOpenChange(false);

  const nativeShare = async () => {
    try {
      await navigator.share({ title: `${STATION.name} ${STATION.frequency}`, text, url });
      close();
    } catch {
      /* partage annulé */
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié");
      close();
    } catch {
      toast.error("Impossible de copier le lien");
    }
  };

  const networks = [
    {
      label: "WhatsApp",
      icon: MessageCircle,
      href: `https://wa.me/?text=${enc(`${text} ${url}`)}`,
    },
    {
      label: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    },
    {
      label: "X (Twitter)",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`,
    },
    {
      label: "Telegram",
      icon: Send,
      href: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`,
    },
    {
      label: "E-mail",
      icon: Mail,
      href: `mailto:?subject=${enc(`${STATION.name} ${STATION.frequency}`)}&body=${enc(`${text} ${url}`)}`,
    },
  ];

  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
      <DrawerContent className="border-border bg-card px-3 pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <DrawerTitle className="px-2 pt-3 text-center text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Partager le direct
        </DrawerTitle>

        <div className="mt-4 space-y-1">
          {networks.map(({ label, icon: Icon, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={close}
              className={ROW}
            >
              <span className={BADGE}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[15px] font-semibold">{label}</span>
            </a>
          ))}

          {canNative && (
            <button type="button" onClick={nativeShare} className={ROW}>
              <span className={BADGE}>
                <Share2 className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium">Plus d'options</span>
            </button>
          )}

          <button type="button" onClick={copyLink} className={ROW}>
            <span className={BADGE}>
              <Copy className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">Copier le lien</span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">{url}</span>
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={close}
          className="mt-4 h-11 w-full rounded-2xl bg-muted text-sm font-semibold text-foreground"
        >
          Annuler
        </button>
      </DrawerContent>
    </Drawer>
  );
}