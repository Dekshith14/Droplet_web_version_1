import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { useAuth } from "@/lib/auth";
import { Mic, Plus, Lightbulb, ArrowRight } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter } from "@/components/ui/drawer";
import QuickLogForm from "@/features/dashboard/QuickLogForm";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/")({
  component: HomePage,
  head: () => ({ meta: [{ title: "Home — Droplet" }] }),
});

const QUOTES = [
  "Progress isn't always visible — but it's always happening.",
  "Small wins compound into big stories.",
  "Today's notes become tomorrow's evidence.",
  "Every entry is a step forward.",
  "Capture the moment — your future self will thank you.",
];

function HomePage() {
  const { user } = useAuth();
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("display_name").eq("user_id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
  const [recordOpen, setRecordOpen] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const handle = profile?.display_name?.trim() || user?.email?.split("@")[0] || "there";
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  return (
    <div className="space-y-10">
      <header className="text-center">
        <p className="text-sm text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Hey, <span>{handle}</span>
        </h1>
      </header>

      <div className="space-y-8 text-center">
        <p className="mx-auto max-w-sm text-sm text-muted-foreground sm:text-base">{quote}</p>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={() => setRecordOpen(true)}
            aria-label="Record today"
            className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elegant tap"
          >
            <span className="absolute inset-0 rounded-full bg-primary opacity-40 animate-pulse-ring" />
            <Mic className="relative h-9 w-9" />
          </button>
          <p className="text-sm font-medium">Record today</p>

          <button
            onClick={() => setTextOpen(true)}
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground tap"
          >
            <Plus className="h-4 w-4" /> Quick text entry
          </button>
        </div>
      </div>

      <Link
        to="/app/settings"
        className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft tap"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tip</p>
          <p className="text-sm">Set up your goals to get personalised insights from your entries.</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </Link>

      {/* Record drawer (visual only — opens text entry instead) */}
      <Drawer open={recordOpen} onOpenChange={setRecordOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle className="font-serif text-2xl">Capture your moment</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <p className="mb-4 text-center text-xs text-muted-foreground">
              Voice recording is coming soon — type what's on your mind for now.
            </p>
            <QuickLogForm onSaved={() => setRecordOpen(false)} />
          </div>
          <DrawerFooter />
        </DrawerContent>
      </Drawer>

      <Drawer open={textOpen} onOpenChange={setTextOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle className="font-serif text-2xl">Quick entry</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <QuickLogForm onSaved={() => setTextOpen(false)} />
          </div>
          <DrawerFooter />
        </DrawerContent>
      </Drawer>
    </div>
  );
}
