import { ArrowLeft } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export default function BackButton({ className, tone = "light" }) {
  const navigate = useNavigate();

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else navigate({ to: "/" });
  };

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Retour à la page précédente"
      className={cn(
        "group grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors",
        tone === "dark"
          ? "border border-white/15 text-cream/70 hover:bg-white/10 hover:text-brand-red"
          : "bg-card text-foreground/70 shadow-sm ring-1 ring-border hover:text-brand-pink",
        className
      )}
    >
      <ArrowLeft className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-translate-x-0.5" />
    </button>
  );
}