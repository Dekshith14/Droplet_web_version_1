import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/whats-new")({
  component: WhatsNew,
  head: () => ({
    meta: [
      { title: "What's New — Droplet" },
      { name: "description", content: "The latest improvements and releases shipped to Droplet." },
      { property: "og:title", content: "What's New — Droplet" },
      { property: "og:description", content: "The latest improvements and releases shipped to Droplet." },
    ],
  }),
});

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="inline-block h-2.5 w-2.5 rounded-full bg-foreground" />
      <span className="font-serif text-2xl font-bold tracking-tight">Droplet</span>
      <span className="ml-1 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium tracking-wider text-muted-foreground">BETA</span>
    </Link>
  );
}

const RELEASES = [
  {
    title: "Capture lows, daily inspiration & home polish",
    bullets: [
      "Capture challenges and lows alongside your wins — AI now suggests them automatically on the review screen",
      "New 'Highs & Lows' section in your weekly recap with pattern synthesis",
      "Daily inspiration notes on Home — verified quotes and thoughts to ground your work",
      "Refined Home layout with more breathing room around your greeting",
    ],
  },
  {
    title: "Target lifecycle & polish",
    bullets: [
      "You can now complete, archive, or cancel targets",
      "Past targets are visible in Settings with status badges",
      "Reactivate any past target with one tap",
      "Renamed 'Goals' to 'Targets' across the app for clarity",
    ],
  },
  {
    title: "Team insights & behaviour lens",
    bullets: [
      "Invite teammates and see shared behaviour patterns",
      "New Behaviour Lens page with radar chart visualisation",
      "Team-level progress reports for managers",
      "Improved weekly recap summaries",
    ],
  },
  {
    title: "Droplet is live 🎉",
    bullets: [
      "Record daily wins with voice or text in under 30 seconds",
      "AI-powered summaries map entries to your targets automatically",
      "Weekly and monthly recaps to track your progress",
      "Generate review-ready drafts from your evidence",
      "Upload your company's review template for tailored output",
    ],
  },
];

function WhatsNew() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Wordmark />
          <nav className="hidden items-center gap-7 text-sm md:flex">
            <Link to="/how-it-works" className="text-muted-foreground hover:text-foreground">How it works</Link>
            <Link to="/blog" className="text-muted-foreground hover:text-foreground">Blog</Link>
            <Link to="/whats-new" className="text-foreground">What's New</Link>
            <Link to="/login"><Button size="sm" variant="outline" className="rounded-full border-foreground/20 px-5">Login</Button></Link>
          </nav>
          <Link to="/signup" className="md:hidden">
            <Button size="sm" className="rounded-full bg-foreground px-4 text-background">Get started</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mb-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-foreground" />
          What's New
        </div>
        <h1 className="font-serif text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          The latest from Droplet
        </h1>
        <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
          Improvements, fixes, and fresh thinking — shipped in the open.
        </p>

        <ol className="mt-12 space-y-6">
          {RELEASES.map((r, i) => (
            <li key={r.title} className="rounded-3xl border border-border bg-card p-7 shadow-soft sm:p-9">
              <div className="flex items-start gap-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-sm font-semibold">
                  {RELEASES.length - i}
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">{r.title}</h2>
                  <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
                    {r.bullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-foreground/50" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2">
            <Logo className="h-5 w-5" />
            <span className="font-serif text-lg font-bold">Droplet</span>
            <span className="text-xs text-muted-foreground">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/how-it-works" className="hover:text-foreground">How it works</Link>
            <Link to="/blog" className="hover:text-foreground">Blog</Link>
            <Link to="/whats-new" className="hover:text-foreground">What's New</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
