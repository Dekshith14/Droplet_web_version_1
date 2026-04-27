import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { addWeeks, startOfWeek, endOfWeek, format, parseISO, isSameDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, History, FileEdit, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/app/recap")({
  component: RecapPage,
  head: () => ({ meta: [{ title: "Recaps — Droplet" }] }),
});

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function RecapPage() {
  const { user } = useAuth();
  const [offset, setOffset] = useState(0);
  const today = new Date();
  const weekStart = startOfWeek(addWeeks(today, offset), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });

  const { data: entries, isLoading } = useQuery({
    queryKey: ["entries-week", user?.id, format(weekStart, "yyyy-MM-dd")],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .eq("user_id", user!.id)
        .gte("entry_date", format(weekStart, "yyyy-MM-dd"))
        .lte("entry_date", format(weekEnd, "yyyy-MM-dd"));
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const hasEntry = (d: Date) => entries?.some(e => isSameDay(parseISO(e.entry_date), d)) ?? false;
  const total = entries?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Recaps</h1>
        <Button variant="outline" size="sm" className="rounded-full">
          <History className="mr-1 h-4 w-4" /> View All
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{total} {total === 1 ? "entry" : "entries"} this week</p>
        <div className="flex items-center gap-2">
          <button onClick={() => setOffset(o => o - 1)} className="rounded-full p-1.5 hover:bg-muted tap" aria-label="Previous week">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <p className="text-sm font-medium">{format(weekStart, "MMM d")} – {format(weekEnd, "MMM d")}</p>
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
              <p className="text-sm font-medium">Your weekly recap unlocks on Friday at 6:00 PM</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Change your recap day in <Link to="/app/settings" className="underline">Settings</Link>
              </p>
            </div>
          </>
        )}
      </div>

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
