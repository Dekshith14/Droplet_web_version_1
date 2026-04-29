import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { CATEGORIES, categoryEmoji, categoryLabel, type CategoryValue } from "@/lib/categories";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/app/timeline")({
  component: TimelinePage,
  head: () => ({ meta: [{ title: "Timeline — Droplet" }] }),
});

interface Entry {
  id: string;
  content: string;
  category: string;
  entry_date: string;
}

function TimelinePage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [range, setRange] = useState<{ from?: Date; to?: Date }>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<Entry | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<CategoryValue>("other");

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
      return data as Entry[];
    },
    enabled: !!user,
  });

  const update = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      const { error } = await supabase
        .from("entries")
        .update({ content: editContent.trim(), category: editCategory })
        .eq("id", editing.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["entries"] });
      setEditing(null);
      toast.success("Entry updated");
    },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("entries").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["entries"] });
      toast.success("Entry deleted");
    },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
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

  const grouped = useMemo(() => {
    const m = new Map<string, Entry[]>();
    for (const e of filtered) {
      if (!m.has(e.entry_date)) m.set(e.entry_date, []);
      m.get(e.entry_date)!.push(e);
    }
    return Array.from(m.entries());
  }, [filtered]);

  function startEdit(e: Entry) {
    setEditing(e);
    setEditContent(e.content);
    setEditCategory((e.category as CategoryValue) ?? "other");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Timeline</h1>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-full">
              <Calendar className="mr-1 h-4 w-4" />
              <span className="hidden sm:inline">Filter dates</span>
              <span className="sm:hidden">Filter</span>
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
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {format(parseISO(date), "EEEE, MMM d")}
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {visible.map(e => (
                  <li key={e.id} className="group flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground" />
                    <span className="min-w-0 flex-1 break-words">
                      {e.content}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {categoryEmoji(e.category)} {categoryLabel(e.category)}
                      </span>
                    </span>
                    <div className="flex shrink-0 gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        onClick={() => startEdit(e)}
                        className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label="Edit entry"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => { if (confirm("Delete this entry?")) del.mutate(e.id); }}
                        className="rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Edit entry</DialogTitle>
          </DialogHeader>
          <Textarea
            value={editContent}
            onChange={e => setEditContent(e.target.value)}
            className="min-h-[120px] resize-none rounded-xl"
            maxLength={1000}
          />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button
                key={c.value}
                type="button"
                onClick={() => setEditCategory(c.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium tap ${
                  editCategory === c.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)} className="rounded-full">Cancel</Button>
            <Button
              onClick={() => update.mutate()}
              disabled={!editContent.trim() || update.isPending}
              className="rounded-full bg-foreground text-background hover:bg-foreground/90"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
