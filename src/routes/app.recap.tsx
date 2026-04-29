import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { addWeeks, startOfWeek, endOfWeek, format, parseISO, isSameDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, History, FileEdit, ArrowRight, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/app/recap")({
  component: RecapPage,
  head: () => ({ meta: [{ title: "Recaps — Droplet" }] }),
});

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function RecapPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [offset, setOffset] = useState(0);
  const [recap, setRecap] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const today = new Date();
  const weekStart = startOfWeek(addWeeks(today, offset), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
  const startStr = format(weekStart, "yyyy-MM-dd");
  const endStr = format(weekEnd, "yyyy-MM-dd");

  const { data: entries, isLoading } = useQuery({
    queryKey: ["entries-week", user?.id, startStr],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .eq("user_id", user!.id)
        .gte("entry_date", startStr)
        .lte("entry_date", endStr);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const past = useQuery({
    queryKey: ["recaps", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const gen = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("generate-review", {
        body: { start_date: startStr, end_date: endStr, categories: [] },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      return data as { review: { generated_text: string } };
    },
    onSuccess: (d) => {
      try {
        const parsed = JSON.parse(d.review.generated_text);
        setRecap(parsed.narrative ?? d.review.generated_text);
      } catch {
        setRecap(d.review.generated_text);
      }
      qc.invalidateQueries({ queryKey: ["recaps"] });
      qc.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Weekly recap ready ✨");
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to generate"),
  });

  function loadPast(text: string) {
    try {
      const p = JSON.parse(text);
      setRecap(p.narrative ?? text);
    } catch {
      setRecap(text);
    }
    setHistoryOpen(false);
  }

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const hasEntry = (d: Date) => entries?.some(e => isSameDay(parseISO(e.entry_date), d)) ?? false;
  const total = entries?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Recaps</h1>
        <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-full">
              <History className="mr-1 h-4 w-4" /> View All
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">Past recaps</DialogTitle>
            </DialogHeader>
            {(past.data?.length ?? 0) === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No recaps yet.</p>
            ) : (
              <div className="space-y-2">
                {past.data!.map(r => (
                  <button
                    key={r.id}
                    onClick={() => loadPast(r.generated_text)}
                    className="w-full rounded-xl border border-border p-3 text-left hover:bg-muted tap"
                  >
                    <p className="text-sm font-medium">
                      {format(parseISO(r.date_range_start), "MMM d")} – {format(parseISO(r.date_range_end), "MMM d, yyyy")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Generated {format(parseISO(r.created_at), "MMM d, h:mm a")}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{total} {total === 1 ? "entry" : "entries"} this week</p>
        <div className="flex items-center gap-2">
          <button onClick={() => setOffset(o => o - 1)} className="rounded-full p-1.5 hover:bg-muted tap" aria-label="Previous week">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <p className="whitespace-nowrap text-sm font-medium">{format(weekStart, "MMM d")} – {format(weekEnd, "MMM d")}</p>
          <button onClick={() => setOffset(o => Math.min(0, o + 1))} disabled={offset >= 0} className="rounded-full p-1.5 hover:bg-muted disabled:opacity-30 tap" aria-label="Next week">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <div className="flex justify-between">
              {dates.map((d, i) => {
                const has = hasEntry(d);
                return (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">{DAYS[i]}</span>
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${has ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {d.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 border-t border-border pt-4 text-center">
              <Button
                onClick={() => gen.mutate()}
                disabled={gen.isPending || total === 0}
                className="w-full rounded-full bg-foreground text-background hover:bg-foreground/90 sm:w-auto"
              >
                <Sparkles className="mr-1 h-4 w-4" />
                {gen.isPending ? "Generating…" : "Generate weekly recap"}
              </Button>
              {total === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">Add entries first to generate a recap.</p>
              )}
            </div>
          </>
        )}
      </div>

      {gen.isPending && <Skeleton className="h-40 rounded-2xl" />}

      {recap && !gen.isPending && (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="font-serif text-xl font-bold">Your weekly recap</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{recap}</p>
        </section>
      )}

      <Link to="/app/behaviours" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft tap">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <FileEdit className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Prepare a draft</p>
          <p className="text-xs text-muted-foreground">Generate contents for 1:1, self-assessment, weekly update and more</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </Link>
    </div>
  );
}
