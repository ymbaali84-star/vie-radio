import { createFileRoute } from "@tanstack/react-router";
import AdminSettings from "@/components/admin/AdminSettings";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminSettings,
});