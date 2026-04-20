import { createFileRoute } from "@tanstack/react-router";
import EntriesView from "@/features/dashboard/EntriesView";

export const Route = createFileRoute("/dashboard/entries")({
  component: EntriesPage,
  head: () => ({ meta: [{ title: "My Entries — Droplet" }] }),
});

function EntriesPage() {
  return <EntriesView />;
}