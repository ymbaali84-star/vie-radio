import { createFileRoute } from "@tanstack/react-router";
import AccountPanel from "@/components/account/AccountPanel";

export const Route = createFileRoute("/_authed/compte")({
  head: () => ({ meta: [{ title: "Mon compte — VIE RADIO" }] }),
  component: ComptePage
});

function ComptePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Compte
        </p>
        <h1 className="mt-1 font-semibold [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-[22px]">Mon compte</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Vos informations VIE RADIO et la gestion de votre compte.
        </p>
      </header>

      <AccountPanel />
    </div>);

}