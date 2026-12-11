import { createFileRoute } from "@tanstack/react-router";
import BannerManager from "@/components/admin/BannerManager";

export const Route = createFileRoute("/_authed/admin/bannieres")({
  head: () => ({ meta: [{ title: "Publicités — VIE RADIO" }] }),
  component: AdminBannieres,
});

function AdminBannieres() {
  return <BannerManager />;
}