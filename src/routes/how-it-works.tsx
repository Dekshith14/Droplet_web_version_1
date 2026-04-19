import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Logo";

export const Route = createFileRoute("/how-it-works")({
  component: HowItWorks,
  head: () => ({
    meta: [
      { title: "How Droplet Works" },
      { name: "description", content: "Log daily wins, let AI categorize them, and generate a performance review narrative in minutes." },
    ],
  }),
});

const STEPS = [
  { n: 1, title: "Log your daily wins", body: "Spend under 60 seconds capturing what you accomplished today.", emoji: "📝" },
  { n: 2, title: "Auto-categorized", body: "Tag each entry: Leadership, Delivery, Collaboration, Learning, or Other.", emoji: "🗂️" },
  { n: 3, title: "AI builds your narrative", body: "Pick a date range. Droplet writes a polished, first-person review.", emoji: "🤖" },
  { n: 4, title: "Export to PDF", body: "Download a clean PDF or copy to clipboard. Done.", emoji: "📄" },
];

function HowItWorks() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/"><Wordmark /></Link>
          <Link to="/signup"><Button size="sm" className="rounded-full">Get started</Button></Link>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        <h1 className="text-3xl font-bold sm:text-4xl">How Droplet works</h1>
        <p className="mt-3 text-muted-foreground">Four steps from a habit to a review narrative.</p>

        <ol className="mt-10 space-y-6">
          {STEPS.map((s) => (
            <li key={s.n} className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-lg font-bold text-primary-foreground">{s.n}</div>
              <div>
                <h3 className="text-lg font-semibold">{s.emoji} {s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Phone mockup */}
        <div className="my-12 flex justify-center">
          <div className="relative h-[460px] w-[230px] rounded-[2.5rem] border-8 border-foreground/80 bg-background shadow-2xl">
            <div className="absolute left-1/2 top-2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-foreground/60" />
            <div className="flex h-full flex-col gap-3 p-4 pt-8">
              <p className="text-xs font-semibold">Today — Mon Apr 19</p>
              <div className="rounded-xl bg-gradient-brand p-3 text-xs text-primary-foreground shadow">
                <p className="font-semibold">🔥 14-day streak</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 text-[11px]">
                <p className="font-medium">What did you accomplish?</p>
                <div className="mt-2 h-12 rounded-md bg-muted" />
              </div>
              <div className="rounded-xl border border-border bg-card p-3 text-[11px]">
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">Delivery</span>
                <p className="mt-1.5">Shipped onboarding flow v2 to production.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link to="/signup"><Button size="lg" className="rounded-full bg-gradient-brand text-primary-foreground shadow-elegant">Start logging today — it's free</Button></Link>
        </div>
      </section>
    </div>
  );
}
