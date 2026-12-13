import { createFileRoute, redirect } from "@tanstack/react-router";

/** Ancienne adresse de la page de téléchargement : renvoie vers la nouvelle. */
export const Route = createFileRoute("/_site/telecharger")({
  beforeLoad: () => {
    throw redirect({ to: "/telechargement" });
  },
});