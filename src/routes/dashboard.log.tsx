import { createFileRoute } from "@tanstack/react-router";
import LogView from "@/features/dashboard/LogView";

export const Route = createFileRoute("/dashboard/log")({
  component: LogPage,
  head: () => ({ meta: [{ title: "Log Today — Droplet" }] }),
});

function LogPage() {
  return <LogView />;
}