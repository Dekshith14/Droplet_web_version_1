import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Wordmark, Logo } from "@/components/Logo";
import { Sparkles, Clock, Flame, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "Droplet — Turn Daily Work into Performance Review Evidence" },
      { name: "description", content: "Log small wins daily. Droplet turns them into compelling performance review narratives — automatically." },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Wordmark />
          <nav className="hidden items-center gap-6 text-sm md:flex">
            <Link to="/how-it-works" className="text-muted-foreground hover:text-foreground">How it works</Link>
            <Link to="/login" className="text-muted-foreground hover:text-foreground">Log in</Link>
            <Link to="/signup"><Button size="sm" className="rounded-full">Get started</Button></Link>
          </nav>
          <Link to="/login" className="text-sm font-medium md:hidden">Log in</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-gradient-brand opacity-20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-3xl px-4 py-16 text-center md:py-24">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center"><Logo className="h-16 w-16" /></div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Turn Daily Work into <span className="text-gradient-brand">Performance Review Evidence</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Log small wins daily. Droplet turns them into compelling performance review narratives — automatically.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <Link to="/signup"><Button size="lg" className="w-full rounded-full bg-gradient-brand text-primary-foreground shadow-elegant tap sm:w-auto">Get Started Free <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
            <Link to="/how-it-works"><Button size="lg" variant="outline" className="w-full rounded-full tap sm:w-auto">See How It Works</Button></Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-4 py-12 md:py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: <Clock className="h-6 w-6" />, title: "Log in 30 seconds", body: "Quick capture of daily wins. No friction, no fluff." },
            { icon: <Sparkles className="h-6 w-6" />, title: "AI-generated summaries", body: "Turn months of entries into a polished narrative." },
            { icon: <Flame className="h-6 w-6" />, title: "Track your streak", body: "Stay accountable with daily logging momentum." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:shadow-elegant">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-brand text-primary-foreground">{f.icon}</div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-5xl px-4 pb-16 md:pb-24">
        <h2 className="mb-6 text-center text-2xl font-bold md:text-3xl">Loved by professionals who hate writing reviews</h2>
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
          {[
            { name: "Sarah K., Senior PM", quote: "I used to dread review season. Now I copy-paste and edit. Done in 20 minutes." },
            { name: "Marco D., Engineering Manager", quote: "Droplet caught wins I'd completely forgotten about. Got promoted." },
            { name: "Priya R., Designer", quote: "The 30-second log is the only journaling habit that ever stuck for me." },
          ].map((t) => (
            <div key={t.name} className="min-w-[85%] shrink-0 snap-center rounded-2xl border border-border bg-card p-6 shadow-sm md:min-w-0">
              <p className="text-sm leading-relaxed">"{t.quote}"</p>
              <p className="mt-4 text-xs font-medium text-muted-foreground">{t.name}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 text-sm md:grid-cols-3">
          <div>
            <Wordmark />
            <p className="mt-2 text-xs text-muted-foreground">Daily wins → review-ready narratives.</p>
          </div>
          <div>
            <p className="font-medium">Product</p>
            <Link to="/how-it-works" className="mt-2 block text-muted-foreground hover:text-foreground">How it works</Link>
            <Link to="/signup" className="mt-1 block text-muted-foreground hover:text-foreground">Sign up</Link>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="font-medium">Account</p>
            <Link to="/login" className="mt-2 block text-muted-foreground hover:text-foreground">Log in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
