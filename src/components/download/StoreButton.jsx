import { Apple, Clock, Download, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Bouton de téléchargement d'une boutique. Tant que le propriétaire n'a pas
 * enregistré le lien dans les réglages, le bouton reste affiché mais inactif.
 */
export default function StoreButton({ href, platform, title, subtitle, availableLabel }) {
  const isAndroid = platform === "android";
  const Icon = isAndroid ? Smartphone : Apple;
  const ready = Boolean(href);

  const content = (
    <>
      <span
        className={cn(
          "grid h-11 w-11 shrink-0 place-items-center rounded-2xl",
          isAndroid
            ? "bg-brand-forest/15 text-brand-forestLight"
            : "bg-brand-gold/15 text-brand-gold"
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          {subtitle}
        </span>
        <span className="mt-0.5 block text-[15px] font-semibold text-foreground">{title}</span>
      </span>
      {ready ? (
        <Download className="h-4 w-4 shrink-0 text-brand-gold" />
      ) : (
        <Clock className="h-4 w-4 shrink-0 text-muted-foreground/50" />
      )}
    </>
  );

  const base =
    "flex min-h-[76px] w-full items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border transition-all";

  if (!ready) {
    return (
      <div className={cn(base, "opacity-70")} aria-disabled="true">
        {content}
        <span className="text-[11px] font-medium text-muted-foreground">Bientôt</span>
      </div>
    );
  }

  return (
    <a
      href={href}
      {...(isAndroid ? { download: "" } : { target: "_blank", rel: "noreferrer noopener" })}
      aria-label={availableLabel}
      className={cn(base, "hover:-translate-y-0.5 hover:ring-brand-gold/50")}
    >
      {content}
    </a>
  );
}