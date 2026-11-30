import { createFileRoute } from "@tanstack/react-router";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";

export const Route = createFileRoute("/_authed/admin/analytique")({
  component: AdminAnalytics,
});

function AdminAnalytics() {
  return <AnalyticsDashboard />;
}