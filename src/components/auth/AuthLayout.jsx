import BackButton from "@/components/BackButton";
import { AUTH_LOGO_URL } from "@/lib/brand";

// Full-screen card shared by the auth pages; it sets its own color tokens so it stays readable under any theme.
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-8 pt-[calc(env(safe-area-inset-top)+2rem)] text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-5">
          <BackButton />
        </div>
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-white px-3 py-2 ring-1 ring-border">
            <img
              src={AUTH_LOGO_URL}
              alt="VIE RADIO 97.1 FM"
              className="h-16 w-auto max-w-[9rem] object-contain" />
            
          </div>
          <h1 className="font-bold tracking-tight [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-2xl">{title}</h1>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-sm">{children}</div>
        {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
      </div>
    </div>);

}