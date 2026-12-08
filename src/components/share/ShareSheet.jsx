import { useEffect, useState } from "react";
import { Copy, Facebook, Mail, MessageCircle, Send, Share2, Twitter } from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { STATION } from "@/lib/brand";

/** Feuille de partage du direct (WhatsApp, Facebook, X, Telegram, e-mail, lien). */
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
      <DrawerContent className="vr-share [&>div:first-child]:hidden">
        <div className="vr-share-body">
          <div className="vr-share-handle" />

          <DrawerTitle className="vr-share-title">
            Partager le direct
            <span className="vr-share-arc" aria-hidden="true" />
          </DrawerTitle>

          <div className="vr-share-list">
            {networks.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={close}
                className="vr-share-row"
              >
                <span className="vr-share-badge">
                  <Icon />
                </span>
                <span>{label}</span>
              </a>
            ))}

            {canNative && (
              <button type="button" onClick={nativeShare} className="vr-share-row vr-share-native">
                <span className="vr-share-badge">
                  <Share2 />
                </span>
                <span>Plus d'options</span>
              </button>
            )}
          </div>

          <div className="vr-share-copy">
            <button type="button" onClick={copyLink} className="vr-share-row">
              <span className="vr-share-badge">
                <Copy />
              </span>
              <span>Copier le lien</span>
            </button>
          </div>

          <button type="button" onClick={close} className="vr-share-cancel">
            Annuler
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}