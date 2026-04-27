import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Calendar, Mic, ChevronDown, ChevronUp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { categoryEmoji, categoryLabel } from "@/lib/categories";

export const Route = createFileRoute("/app/timeline")({
  component: TimelinePage,
  head: () => ({ meta: [{ title: "Timeline — Droplet" }] }),
});

function TimelinePage() {
  const { user } = useAuth();
  const [range, setRange] = useState<{ from?: Date; to?: Date }>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const { data: entries, isLoading } = useQuery({
    queryKey: ["entries", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .eq("user_id", user!.id)
        .order("entry_date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const filtered = useMemo(() => {
    if (!entries) return [];
    return entries.filter(e => {
      const d = parseISO(e.entry_date);
      if (range.from && d < range.from) return false;
      if (range.to && d > range.to) return false;
      return true;
    });
  }, [entries, range]);

  // Group by date
  const grouped = useMemo(() => {
    const m = new Map<string, typeof filtered>();
    for (const e of filtered) {
      if (!m.has(e.entry_date)) m.set(e.entry_date, []);
      m.get(e.entry_date)!.push(e);
    }
    return Array.from(m.entries());
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Timeline</h1>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-full">
              <Calendar className="mr-1 h-4 w-4" /> Filter dates
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto p-0">
            <CalendarUI mode="range" selected={range as any} onSelect={(r: any) => setRange(r ?? {})} />
            {(range.from || range.to) && (
              <div className="border-t p-2">
                <Button variant="ghost" size="sm" className="w-full" onClick={() => setRange({})}>Clear</Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>

      {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>}

      {!isLoading && grouped.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-3xl">📓</p>
          <p className="mt-3 text-sm font-medium">No entries yet</p>
          <p className="text-xs text-muted-foreground">Start capturing what you do.</p>
        </div>
      )}

      <div className="space-y-4">
        {grouped.map(([date, items]) => {
          const isOpen = expanded[date] ?? false;
          const visible = isOpen ? items : items.slice(0, 3);
          return (
            <div key={date} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {format(parseISO(date), "EEEE, MMM d")}
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Mic className="h-3.5 w-3.5" />
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {visible.map(e => (
                  <li key={e.id} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground" />
                    <span className="flex-1">
                      {e.content}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {categoryEmoji(e.category)} {categoryLabel(e.category)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              {items.length > 3 && (
                <button
                  onClick={() => setExpanded(p => ({ ...p, [date]: !isOpen }))}
                  className="mt-3 flex w-full items-center justify-between text-xs text-muted-foreground hover:text-foreground"
                >
                  <span>{isOpen ? "Show less" : `+${items.length - 3} more`}</span>
                  {isOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
