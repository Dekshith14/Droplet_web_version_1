import { createFileRoute } from "@tanstack/react-router";
import ProfileView from "@/features/dashboard/ProfileView";

export const Route = createFileRoute("/dashboard/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Profile — Droplet" }] }),
});

function ProfilePage() {
  return <ProfileView />;
}