import { Apple, Download, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Bouton de téléchargement d'une boutique. Sans lien configuré, il reste
 * affiché mais inactif et annonce la mise en ligne prochaine.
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
      <Download className={cn("h-4 w-4 shrink-0", ready ? "text-brand-gold" : "text-muted-foreground/40")} />
    </>
  );

  const base =
    "flex min-h-[76px] w-full items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border transition-all";

  if (!ready) {
    return (
      <div className={cn(base, "opacity-60")} aria-disabled="true">
        {content}
      </div>
    );
  }

  return (
    <a
      href={href}
      {...(isAndroid ? { download: "" } : { target: "_blank", rel: "noreferrer noopener" })}
      className={cn(base, "hover:-translate-y-0.5 hover:ring-brand-gold/50")}
    >
      {content}
      <span className="sr-only">{availableLabel}</span>
    </a>
  );
}