import { Link, Outlet, createFileRoute, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Wordmark, Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger, DrawerHeader, DrawerTitle, DrawerFooter } from "@/components/ui/drawer";
import { Home, NotebookPen, ListChecks, Sparkles, User, Plus, Moon, Sun, LogOut } from "lucide-react";
import HomeView from "@/features/dashboard/HomeView";
import QuickLogForm from "@/features/dashboard/QuickLogForm";
import { z } from "zod";

const tabSchema = z.object({
  tab: z.enum(["home", "log", "entries", "review", "profile"]).optional(),
});

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
  validateSearch: tabSchema,
  head: () => ({ meta: [{ title: "Dashboard — Droplet" }] }),
});

const TAB_TO_PATH = {
  home: "/dashboard",
  log: "/dashboard/log",
  entries: "/dashboard/entries",
  review: "/dashboard/review",
  profile: "/dashboard/profile",
} as const;

type DashboardTab = keyof typeof TAB_TO_PATH;

const NAV = [
  { id: "home", label: "Home", icon: Home, to: "/dashboard" },
  { id: "log", label: "Log", icon: NotebookPen, to: "/dashboard/log" },
  { id: "entries", label: "Entries", icon: ListChecks, to: "/dashboard/entries" },
  { id: "review", label: "Review", icon: Sparkles, to: "/dashboard/review" },
  { id: "profile", label: "Profile", icon: User, to: "/dashboard/profile" },
] as const;

function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const { tab } = Route.useSearch();
  const { theme, toggle } = useTheme();
  const [fabOpen, setFabOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) nav({ to: "/login", replace: true });
  }, [loading, nav, user]);

  useEffect(() => {
    if (tab && location.pathname === "/dashboard") {
      nav({ to: TAB_TO_PATH[tab as DashboardTab], replace: true });
    }
  }, [location.pathname, nav, tab]);

  if (loading || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><Logo className="h-12 w-12 animate-pulse" /></div>;
  }

  const isActive = (to: (typeof NAV)[number]["to"]) => location.pathname === to;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur md:hidden">
        <Wordmark />
        <button onClick={toggle} className="rounded-full p-2 tap" aria-label="Toggle theme">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>

      <div className="md:flex">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border/60 bg-card p-5 md:flex md:flex-col">
          <Wordmark />
          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {NAV.map(n => {
              const Icon = n.icon;
              const active = isActive(n.to);
              return (
                <Link key={n.id} to={n.to}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm tap ${active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted"}`}>
                  <Icon className="h-4 w-4" /> {n.label}
                </Link>
              );
            })}
          </nav>
          <Link to="/dashboard/log">
            <Button className="w-full rounded-full bg-gradient-brand text-primary-foreground shadow-elegant">
              <Plus className="mr-1 h-4 w-4" /> Log Today
            </Button>
          </Link>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <button onClick={toggle} className="flex items-center gap-1.5 rounded-full px-2 py-1 hover:bg-muted">
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />} {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button onClick={async () => { await signOut(); nav({ to: "/", replace: true }); }} className="flex items-center gap-1.5 rounded-full px-2 py-1 hover:bg-muted">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="mx-auto w-full max-w-2xl px-4 py-6 md:flex-1 md:px-8 md:py-10">
          {location.pathname === "/dashboard" ? (
            <HomeView
              onQuickLog={() => nav({ to: "/dashboard/log" })}
              onSeeAll={() => nav({ to: "/dashboard/entries" })}
            />
          ) : (
            <Outlet />
          )}
        </main>
      </div>

      {/* Mobile FAB */}
      <Drawer open={fabOpen} onOpenChange={setFabOpen}>
        <DrawerTrigger asChild>
          <button
            aria-label="Quick log"
            className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground shadow-elegant tap md:hidden">
            <Plus className="h-6 w-6" />
          </button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Quick log</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <QuickLogForm onSaved={() => setFabOpen(false)} />
          </div>
          <DrawerFooter />
        </DrawerContent>
      </Drawer>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background/95 backdrop-blur md:hidden">
        {NAV.map(n => {
          const Icon = n.icon;
          const active = isActive(n.to);
          return (
            <Link key={n.id} to={n.to}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] tap ${active ? "text-primary" : "text-muted-foreground"}`}>
              <Icon className="h-5 w-5" />{n.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
