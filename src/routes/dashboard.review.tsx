import { createFileRoute } from "@tanstack/react-router";
import ReviewView from "@/features/dashboard/ReviewView";

export const Route = createFileRoute("/dashboard/review")({
  component: ReviewPage,
  head: () => ({ meta: [{ title: "Generate Review — Droplet" }] }),
});

function ReviewPage() {
  return <ReviewView />;
}