import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { ArrowRight, Mic, Type, Check } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "Droplet — Work Performance Intelligence" },
      { name: "description", content: "Capture your work as you go. Droplet turns it into clear, structured evidence — aligned to your goals and ready to share." },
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

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-foreground" />
      {children}
    </div>
  );
}

function HeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-md rotate-[3deg] rounded-2xl border border-border bg-card p-7 shadow-elegant sm:p-8">
      <span className="absolute -top-3 right-6 rounded-full bg-gradient-brand px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-soft">
        Today
      </span>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
      <div className="mt-5 space-y-4 font-serif text-lg leading-snug">
        <p>Wrapped up interviews for the Senior PM role.</p>
        <p>
          Launched the new <span className="rounded bg-primary/15 px-1.5 py-0.5">onboarding checklist</span> for March cohort.
        </p>
        <p>Resolved a team conflict before it escalated.</p>
      </div>
    </div>
  );
}

function StepCard({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-full border border-border text-sm font-medium">
        {n}
      </div>
      <h3 className="font-serif text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Wordmark />
          <nav className="hidden items-center gap-7 text-sm md:flex">
            <Link to="/how-it-works" className="text-muted-foreground hover:text-foreground">How it works</Link>
            <Link to="/blog" className="text-muted-foreground hover:text-foreground">Blog</Link>
            <Link to="/whats-new" className="text-muted-foreground hover:text-foreground">What's New</Link>
            <Link to="/login">
              <Button size="sm" variant="outline" className="rounded-full border-foreground/20 px-5">Login</Button>
            </Link>
          </nav>
          <Link to="/login" className="md:hidden">
            <Button size="sm" variant="outline" className="rounded-full border-foreground/20 px-4">Login</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in oklab, var(--foreground) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 6%, transparent) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:py-28">
          <div>
            <Eyebrow>Work Performance Intelligence</Eyebrow>
            <h1 className="font-serif text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Your performance review shouldn't rely on{" "}
              <span className="relative italic">
                vibes
                <span className="absolute -bottom-1 left-0 right-0 h-2 -z-10 rounded bg-primary/30" aria-hidden="true" />
              </span>
            </h1>
            <p className="mt-6 max-w-md text-base text-muted-foreground sm:text-lg">
              Capture your work as you go. Droplet turns it into clear, structured evidence — aligned to your goals and ready to share.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <Link to="/signup">
                <Button size="lg" className="group rounded-full bg-foreground px-7 text-background hover:bg-foreground/90">
                  Get early access
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                <span><span className="font-semibold text-foreground">10</span> spots left — join now for free</span>
              </p>
            </div>
          </div>
          <div className="relative flex justify-center md:justify-end">
            <HeroCard />
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="border-t border-border/60 bg-background">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Eyebrow>The Process</Eyebrow>
          <h2 className="max-w-2xl font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Capture what matters in seconds
          </h2>
          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            At the end of the day, add a quick droplet. One sentence. A few bullets. Or a short voice note. That's it.
          </p>

          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start">
            <div className="grid gap-4">
              <StepCard n={1} title="Speak or type" body="Voice notes or text. Whatever feels natural in the moment." />
              <StepCard n={2} title="See your progress" body="Your entries are automatically mapped to your goals, OKRs, achievements and behaviours." />
              <StepCard n={3} title="Discover patterns" body="Review-ready summaries and behavioural insights for you and your team." />
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">New Entry</p>
              <div className="mt-3 inline-flex rounded-full bg-muted p-1">
                <button className="inline-flex items-center gap-1.5 rounded-full bg-background px-4 py-1.5 text-sm font-medium shadow-soft">
                  <Mic className="h-3.5 w-3.5" /> Voice
                </button>
                <button className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground">
                  <Type className="h-3.5 w-3.5" /> Text
                </button>
              </div>
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl bg-muted/40 py-12">
                <button className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elegant">
                  <span className="absolute inset-0 rounded-full bg-primary opacity-40 animate-pulse-ring" />
                  <Mic className="relative h-7 w-7" />
                </button>
                <p className="mt-4 text-sm text-muted-foreground">Tap to record</p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Weekly Recap</p>
                  <h4 className="mt-1 font-serif text-base font-semibold">Wins</h4>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    <li>Finalising the team structure</li>
                    <li>Onboarding checklist live</li>
                    <li>Resolved a team conflict</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Behaviour Highlights</p>
                  <ul className="mt-2 space-y-2 text-sm">
                    {[
                      ["Collaboration", "12"],
                      ["Ownership", "8"],
                      ["Strategic thinking", "6"],
                    ].map(([k, v]) => (
                      <li key={k} className="flex items-center justify-between">
                        <span>{k}</span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{v} entries</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Review Season */}
      <section className="border-t border-border/60 bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
          <div>
            <Eyebrow>Review Season</Eyebrow>
            <h2 className="font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Built for reviews. Not pressure.
            </h2>
            <p className="mt-5 text-base text-muted-foreground sm:text-lg">
              No catching up. No guessing. No stress. Your daily updates compound quietly in the background. When it's time to write your self-review, you're already prepared.
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
            <p className="font-serif text-xl font-semibold">When review time comes</p>
            <p className="mt-1 text-sm text-muted-foreground">You already have everything you need:</p>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                "A clear record of what you've done",
                "Examples linked to your goals",
                "Summaries of achievements and behaviours demonstrated",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                    <Check className="h-3 w-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Eyebrow>Who it's for</Eyebrow>
          <h2 className="max-w-2xl font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            For individuals and teams
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { title: "Individual contributors", body: "Understand your working patterns and improve every week." },
              { title: "Managers", body: "See behavioural signals across your team, not just output." },
              { title: "HR and leadership", body: "Understand whether company frameworks and values actually show up in daily work." },
            ].map((c) => (
              <div key={c.title} className="rounded-2xl border border-border bg-card p-7 shadow-soft">
                <h3 className="font-serif text-xl font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="whats-new" className="border-t border-border/60 bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Eyebrow>What early users say</Eyebrow>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              "I learned the hard way about recency bias. Now I log wins throughout the week and ask Droplet to create a review draft. My manager sees the full picture.",
              "When my manager asked about my accomplishments for the quarter, my mind went blank. With Droplet, my self-review took 10 minutes instead of 3 hours.",
              "Performance reviews used to feel like an exam. I track small wins daily in my native language. Droplet prepares everything in professional English.",
            ].map((q, i) => (
              <blockquote key={i} className="rounded-2xl border border-border bg-card p-7 shadow-soft">
                <p className="font-serif text-base leading-relaxed">"{q}"</p>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 md:py-32">
          <h2 className="font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            One less thing to worry about
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Add a small work update. Let it compound quietly in the background. Get measurable performance for you and your team.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/signup">
              <Button size="lg" className="group rounded-full bg-foreground px-7 text-background hover:bg-foreground/90">
                Get early access
                <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </div>
        </div>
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
            <Link to="/login" className="hover:text-foreground">Log in</Link>
            <Link to="/signup" className="hover:text-foreground">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
