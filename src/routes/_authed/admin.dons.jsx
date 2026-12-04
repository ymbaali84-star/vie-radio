import { createFileRoute } from "@tanstack/react-router";
import DonationManager from "@/components/admin/DonationManager";

export const Route = createFileRoute("/_authed/admin/dons")({
  component: AdminDonations,
});

function AdminDonations() {
  return <DonationManager />;
}