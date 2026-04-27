import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Target, Plus, Trash2, Sun, Moon, LogOut, Mail, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
  head: () => ({ meta: [{ title: "Settings — Droplet" }] }),
});

const TABS = ["Targets", "Behaviours", "Team", "Preferences", "Profile", "Help"] as const;
type Tab = typeof TABS[number];

function SettingsPage() {
  const [tab, setTab] = useState<Tab>("Targets");

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold sm:text-4xl">Settings</h1>

      <div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium tap ${tab === t ? "bg-card shadow-soft" : "text-muted-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Targets" && <TargetsTab />}
      {tab === "Behaviours" && <BehavioursTab />}
      {tab === "Team" && <TeamTab />}
      {tab === "Preferences" && <PreferencesTab />}
      {tab === "Profile" && <ProfileTab />}
      {tab === "Help" && <HelpTab />}
    </div>
  );
}

const TARGET_TYPES = [
  { value: "annual_goal", label: "Annual Goal" },
  { value: "quarterly_goal", label: "Quarterly Goal" },
  { value: "project", label: "Project" },
  { value: "skill", label: "Skill" },
  { value: "other", label: "Other" },
];

function TargetsTab() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("annual_goal");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeframe, setTimeframe] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["targets", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("targets").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("targets").insert({
        user_id: user!.id,
        type: type as any,
        title: title.trim(),
        description: description.trim() || null,
        timeframe: timeframe.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["targets"] });
      setOpen(false); setTitle(""); setDescription(""); setTimeframe(""); setType("annual_goal");
      toast.success("Target added");
    },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("targets").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["targets"] }); toast.success("Removed"); },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Your Targets</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="rounded-full"><Plus className="mr-1 h-4 w-4" /> Add target</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">Add Target</DialogTitle>
            </DialogHeader>
            <form onSubmit={e => { e.preventDefault(); if (title.trim()) add.mutate(); }} className="space-y-4">
              <div>
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TARGET_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Increase revenue by 20%" className="mt-1.5" required />
              </div>
              <div>
                <Label htmlFor="desc">Description</Label>
                <Textarea id="desc" value={description} onChange={e => setDescription(e.target.value)} placeholder="Add more details about this target…" className="mt-1.5 min-h-[90px]" />
              </div>
              <div>
                <Label htmlFor="tf">Timeframe (optional)</Label>
                <Input id="tf" value={timeframe} onChange={e => setTimeframe(e.target.value)} placeholder="e.g., Q1 2026, FY 2026" className="mt-1.5" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-full">Cancel</Button>
                <Button type="submit" disabled={!title.trim() || add.isPending} className="rounded-full">Add Target</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && <Skeleton className="h-40 rounded-2xl" />}

      {!isLoading && (data?.length ?? 0) === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <Target className="mx-auto h-7 w-7 text-muted-foreground" />
          <p className="mt-3 text-sm">Track progress toward your targets by adding them here.</p>
          <p className="text-xs text-muted-foreground">You can type or speak, whatever feels easier.</p>
          <Button onClick={() => setOpen(true)} className="mt-4 rounded-full bg-foreground text-background hover:bg-foreground/90">Add Your First Target</Button>
        </div>
      )}

      <div className="space-y-2">
        {data?.map(t => (
          <div key={t.id} className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                  {TARGET_TYPES.find(x => x.value === t.type)?.label}
                </span>
                {t.timeframe && <span className="text-muted-foreground">{t.timeframe}</span>}
              </div>
              <p className="mt-2 text-sm font-medium">{t.title}</p>
              {t.description && <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>}
            </div>
            <button onClick={() => del.mutate(t.id)} className="rounded-full p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function BehavioursTab() {
  const items = [
    { name: "Ownership", body: "Take responsibility for outcomes." },
    { name: "Collaboration", body: "Work effectively across teams." },
    { name: "Communication", body: "Share clear, timely updates." },
    { name: "Customer Focus", body: "Connect work to user value." },
    { name: "Continuous Improvement", body: "Reflect, learn, iterate." },
  ];
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">These are the behaviours Droplet looks for in your entries.</p>
      {items.map(b => (
        <div key={b.name} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="text-sm font-semibold">{b.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{b.body}</p>
        </div>
      ))}
    </div>
  );
}

function TeamTab() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <p className="text-3xl">👥</p>
      <p className="mt-3 text-sm font-medium">Team features coming soon</p>
      <p className="text-xs text-muted-foreground">Share recaps with your manager and request peer feedback.</p>
    </div>
  );
}

function PreferencesTab() {
  const { theme, toggle } = useTheme();
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Appearance</p>
          <p className="text-xs text-muted-foreground">Choose light or dark mode.</p>
        </div>
        <Button variant="outline" size="sm" onClick={toggle} className="rounded-full">
          {theme === "dark" ? <><Sun className="mr-1 h-4 w-4" /> Light</> : <><Moon className="mr-1 h-4 w-4" /> Dark</>}
        </Button>
      </div>
    </div>
  );
}

function ProfileTab() {
  const { user, signOut } = useAuth();
  const initial = user?.email?.[0]?.toUpperCase() ?? "?";
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
        <Avatar className="h-14 w-14 bg-gradient-brand text-primary-foreground">
          <AvatarFallback className="bg-gradient-brand text-primary-foreground">{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user?.email}</p>
          <p className="text-xs text-muted-foreground">
            Member since {user?.created_at ? format(parseISO(user.created_at), "MMM d, yyyy") : "—"}
          </p>
        </div>
      </div>
      <Button onClick={signOut} variant="outline" className="w-full rounded-full">
        <LogOut className="mr-2 h-4 w-4" /> Sign out
      </Button>
    </div>
  );
}

function HelpTab() {
  return (
    <div className="space-y-3">
      <a href="mailto:hello@droplet.app" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft tap">
        <Mail className="h-5 w-5 text-primary" />
        <div className="flex-1">
          <p className="text-sm font-semibold">Contact support</p>
          <p className="text-xs text-muted-foreground">We'll get back within a day.</p>
        </div>
        <ExternalLink className="h-4 w-4 text-muted-foreground" />
      </a>
    </div>
  );
}
