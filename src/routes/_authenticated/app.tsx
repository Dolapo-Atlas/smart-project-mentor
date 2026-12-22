import { createFileRoute, Link, Outlet, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { Mail, ListChecks, LayoutDashboard, LogOut, ArrowLeft, ShieldAlert, FileBarChart2, Contact, FolderKanban, MoreHorizontal, FileText, Users, Wallet, Activity, Gauge, Gavel, Award, Send, GitPullRequest, CheckCircle2, Compass, Settings, Shield, UserCheck, Megaphone, Sparkles, PauseCircle, Camera, LayoutTemplate, CreditCard, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import atlasMark from "@/assets/atlas-mark.png.asset.json";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getOverview } from "@/lib/sim.functions";
import { getActiveProject } from "@/lib/projects.functions";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import { LearningDrawer } from "@/components/learning-drawer";
import { NotificationsBell } from "@/components/notifications-bell";
import { MarketingExport } from "@/components/marketing-export";
import { PauseProjectDialog } from "@/components/pause-project-dialog";
import { ProjectInitiationPack } from "@/components/dashboard/project-initiation-pack";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRef } from "react";
import { PhaseProgressCard } from "@/components/dashboard/phase-progress-card";
import { LockedModuleGate } from "@/components/dashboard/locked-module-gate";
import { PaymentSuccessDialog } from "@/components/dashboard/payment-success-dialog";
import { FirstTaskGate } from "@/components/dashboard/first-task-gate";
import { useFirstEmailGate } from "@/lib/use-first-email-gate";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

const ADMIN_EMAILS = ["rasaqdolapo@gmail.com", "fuhad.dolapo@gmail.com"];

const ADMIN_LINKS: NavItem[] = [
  { to: "/admin/partnerships", label: "Partnerships", icon: Users },
  { to: "/admin/walkthrough", label: "Walkthrough registrations", icon: UserCheck },
  { to: "/admin/signups", label: "Early access signups", icon: UserCheck },
  { to: "/admin/analytics", label: "Analytics overview", icon: LayoutDashboard },
  { to: "/admin/tracking", label: "Learner tracking", icon: ListChecks },
  { to: "/admin/evals", label: "AI evals", icon: Shield },
  { to: "/admin/integrity", label: "Simulation integrity", icon: Shield },
  { to: "/admin/marketing", label: "Marketing agent", icon: Megaphone },
];

type NavItem = {
  to: string;
  label: string;
  icon: typeof Mail;
  exact?: boolean;
  tour?: string;
};

// Always-visible items. Inbox & Tasks anchor every phase — they're how the user
// receives and acts on work.
const PINNED: NavItem[] = [
  { to: "/app", label: "Home", icon: LayoutDashboard, exact: true, tour: "dashboard" },
  { to: "/app/inbox", label: "Inbox", icon: Mail, tour: "inbox" },
  { to: "/app/tasks", label: "Tasks", icon: ListChecks, tour: "tasks" },
];

// Phase-specific items surface the modules that actually matter right now.
// Each phase gets 3 contextual items, keeping the sidebar to 6 visible slots
// (3 pinned + 3 contextual) before the "More" overflow.
const PHASE_NAV: Record<string, NavItem[]> = {
  initiation: [
    { to: "/app/stakeholders", label: "People", icon: Contact, tour: "stakeholders" },
    { to: "/app/charter", label: "Charter", icon: FileText, tour: "documents" },
    { to: "/app/gates", label: "Kick-off gate", icon: Gavel },
  ],
  planning: [
    { to: "/app/raid", label: "RAID", icon: ShieldAlert },
    { to: "/app/budget", label: "Budget", icon: Wallet },
    { to: "/app/charter", label: "Charter", icon: FileText },
  ],
  execution: [
    { to: "/app/raid", label: "RAID", icon: ShieldAlert },
    { to: "/app/meetings", label: "Meetings", icon: Users },
    { to: "/app/reports", label: "Reports", icon: FileBarChart2 },
  ],
  monitoring: [
    { to: "/app/reports", label: "Reports", icon: FileBarChart2 },
    { to: "/app/health", label: "Health", icon: Activity },
    { to: "/app/progress", label: "Progress", icon: Gauge },
  ],
  "go-live": [
    { to: "/app/gates", label: "Go-live gate", icon: Gavel },
    { to: "/app/health", label: "Health", icon: Activity },
    { to: "/app/reports", label: "Reports", icon: FileBarChart2 },
  ],
  closure: [
    { to: "/app/reports", label: "Reports", icon: FileBarChart2 },
    { to: "/app/lessons", label: "Retros", icon: Sparkles },
    { to: "/app/results", label: "Close out", icon: Award },
  ],
};

// Overflow is grouped so the 15+ modules stop feeling like peers competing for
// attention. Renames: Learning → Competencies, Lessons → Retrospectives, so the
// difference between them is obvious from the label alone.
type NavGroup = { label: string; items: NavItem[] };
const MORE_GROUPS: NavGroup[] = [
  {
    label: "Reporting",
    items: [
      { to: "/app/reports", label: "Status reports", icon: FileBarChart2 },
      { to: "/app/health", label: "Project health", icon: Activity },
      { to: "/app/progress", label: "Progress", icon: Gauge },
      { to: "/app/reviews", label: "Reviews", icon: Award },
      { to: "/app/completed", label: "Completed work", icon: CheckCircle2 },
    ],
  },
  {
    label: "Communications",
    items: [
      { to: "/app/meetings", label: "Meetings", icon: Users },
      { to: "/app/comms", label: "Stakeholder Comms", icon: Send },
      { to: "/app/stakeholders", label: "People", icon: Contact },
    ],
  },
  {
    label: "Artifacts",
    items: [
      { to: "/app/charter", label: "Project charter", icon: FileText },
      { to: "/app/raid", label: "RAID log", icon: ShieldAlert },
      { to: "/app/budget", label: "Budget", icon: Wallet },
      { to: "/app/documents", label: "Documents", icon: FileText },
      { to: "/app/deliverables", label: "Deliverables", icon: FileText },
      { to: "/app/templates", label: "Templates", icon: LayoutTemplate },
    ],
  },
  {
    label: "Governance",
    items: [
      { to: "/app/changes", label: "Change requests", icon: GitPullRequest },
      { to: "/app/gates", label: "Phase gates", icon: Gavel },
    ],
  },
  {
    label: "Learning",
    items: [
      { to: "/app/learning", label: "Competencies", icon: Compass },
      { to: "/app/lessons", label: "Retrospectives", icon: Sparkles },
      { to: "/app/milestones", label: "Milestones", icon: Award },
      { to: "/app/results", label: "Final review & certificate", icon: Award },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/app/gemini", label: "Gemini AI features", icon: Sparkles },
      { to: "/app/workplace-tools", label: "Workplace tools", icon: Sparkles },
      { to: "/app/account", label: "Account & purchase", icon: CreditCard },
      { to: "/app/settings", label: "Settings", icon: Settings },
    ],
  },
];

function normalisePhase(p?: string | null): keyof typeof PHASE_NAV {
  const k = (p ?? "").toLowerCase().trim();
  if (k.startsWith("init")) return "initiation";
  if (k.startsWith("plan")) return "planning";
  if (k.startsWith("exec")) return "execution";
  if (k.startsWith("mon")) return "monitoring";
  if (k.startsWith("go")) return "go-live";
  if (k.startsWith("clos")) return "closure";
  return "execution";
}

/**
 * Home, Inbox and Tasks form the free workplace preview. Account, settings,
 * project selection and checkout must also remain reachable. Every other
 * workspace route is premium and is centrally gated here, so a newly added
 * module cannot accidentally ship without a paywall wrapper.
 *
 * Charter is the one intentional exception: its own screen exposes only the
 * free first half and replaces the remaining sections with the unlock panel.
 */
function isPremiumWorkspaceRoute(pathname: string): boolean {
  // Router pathnames can carry a trailing slash depending on how a learner
  // arrived. Normalise it before comparing so `/app/raid/` cannot bypass the
  // same gate that protects `/app/raid`.
  const route = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const freeRoutes = new Set([
    "/app",
    "/app/inbox",
    "/app/tasks",
    "/app/charter",
    "/app/unlock",
    "/app/account",
    "/app/settings",
    "/app/projects",
  ]);
  if (freeRoutes.has(route)) return false;
  if (route.startsWith("/app/projects/")) return false;
  // Fail closed: every present or future workspace descendant not explicitly
  // listed above is part of the paid simulation.
  return route.startsWith("/app/");
}

/**
 * Routes that stay open while the day-one first-email task is outstanding.
 * Everything else in the workspace shows the first-task gate instead.
 */
const FIRST_TASK_OPEN_ROUTES = new Set([
  "/app",
  "/app/inbox",
  "/app/projects",
  "/app/account",
  "/app/settings",
  "/app/unlock",
]);

function labelForRoute(pathname: string): string {
  const route = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const all = [...PINNED, ...Object.values(PHASE_NAV).flat(), ...MORE_GROUPS.flatMap((g) => g.items)];
  return all.find((n) => n.to === route)?.label ?? "This module";
}

function AppLayout() {
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isMobile = useIsMobile();
  const mainRef = useRef<HTMLElement | null>(null);
  const isFirstRender = useRef(true);
  const [signingOut, setSigningOut] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const { required: firstTaskRequired } = useFirstEmailGate();

  // Scroll to top on route change without re-triggering animations or
  // multiple deferred scrolls (which caused a visible "snap back" flicker
  // to the previous page's content mid-transition).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isMobile && mainRef.current) {
      const top = mainRef.current.getBoundingClientRect().top + window.scrollY - 8;
      window.scrollTo({ top: Math.max(top, 0), behavior: "auto" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, isMobile]);
  const fetchOverview = useServerFn(getOverview);
  const { data: overview } = useQuery({
    queryKey: ["overview"],
    queryFn: () => fetchOverview(),
    refetchInterval: 15000,
  });
  const fetchActive = useServerFn(getActiveProject);
  const { data: active, isLoading: activeLoading } = useQuery({
    queryKey: ["active-project"],
    queryFn: () => fetchActive(),
  });

  const [userEmail, setUserEmail] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email?.toLowerCase() ?? null);
    });
  }, []);
  const isAdmin = !!userEmail && ADMIN_EMAILS.includes(userEmail);

  useEffect(() => {
    if (activeLoading) return;
    if (active) return;
    if (signingOut) return;
    if (pathname === "/app/projects" || pathname.startsWith("/app/projects/")) return;
    navigate({ to: "/app/projects" });
  }, [active, activeLoading, pathname, navigate, signingOut]);

  const activeAny = active as any;



  async function signOut() {
    setSigningOut(true);
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut();
      toast.success("Signed out");
      navigate({ to: "/auth", replace: true });
    } catch (e) {
      setSigningOut(false);
      toast.error(e instanceof Error ? e.message : "Sign out failed");
    }
  }

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const phaseKey = normalisePhase(overview?.state?.phase as string | undefined);
  const phaseLabel =
    phaseKey === "go-live"
      ? "Go-Live"
      : phaseKey === "monitoring"
        ? "Monitoring & Control"
        : phaseKey.charAt(0).toUpperCase() + phaseKey.slice(1);
  const NAV: NavItem[] = [...PINNED, ...PHASE_NAV[phaseKey]];
  const navTos = new Set(NAV.map((n) => n.to));
  const MORE_GROUPS_FILTERED = MORE_GROUPS.map((g) => ({
    label: g.label,
    items: g.items.filter((n) => !navTos.has(n.to)),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-background text-foreground paper-texture">
      <div className="mx-auto grid min-h-screen max-w-[1400px] grid-cols-1 md:grid-cols-[260px_1fr]">
        <aside className="flex flex-col border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-5 py-6 shadow-[1px_0_0_0_rgba(0,0,0,0.08)] md:border-b-0 md:border-r md:border-r-black/20">
          <Link to="/app" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-sidebar-foreground">
            <img
              src={atlasMark.url}
              alt="Atlas"
              className="h-8 w-8 object-contain"
              draggable={false}
            />
            Atlas
          </Link>
          <div className="mt-1 text-xs uppercase tracking-[0.18em] text-sidebar-foreground/70">
            {overview?.state?.project_name ?? "Loading…"}
          </div>

          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/85">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-orange" />
            Phase · {phaseLabel}
          </div>

          <div className="mt-3 flex justify-end">
            <NotificationsBell />
          </div>

          <nav className="mt-6 grid grid-cols-3 gap-2">
            {NAV.map(({ to, label, icon: Icon, exact }) => {
              const active = isActive(to, exact);
              const badge =
                to === "/app/inbox"
                  ? overview?.unread
                  : to === "/app/tasks"
                  ? overview?.openTasks
                  : to === "/app/documents"
                  ? overview?.docs
                  : undefined;
              return (
                <Link
                  key={to}
                  to={to}
                  data-tour={NAV.find((n) => n.to === to)?.tour}
                  className={`relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-md p-2 text-center text-[11px] font-medium leading-tight transition duration-200 ${
                    active
                      ? "bg-white text-navy shadow-[0_2px_0_0_var(--accent-orange)] ring-1 ring-accent-orange/60"
                      : "bg-white/5 text-white/85 hover:bg-white/10 hover:text-white hover:-translate-y-0.5"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${active ? "text-accent-orange" : "text-white/90"}`}
                    strokeWidth={2.25}
                  />
                  <span className="line-clamp-2">{label}</span>
                  {badge ? (
                    <span
                      className="absolute right-1 top-1 min-w-[18px] rounded-full bg-accent-orange px-1.5 py-0.5 text-center text-[10px] font-semibold text-white shadow"
                    >
                      {badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-md bg-white/5 p-2 text-center text-[11px] font-medium leading-tight text-white/85 transition duration-200 hover:bg-white/10 hover:text-white hover:-translate-y-0.5"
                >
                  <MoreHorizontal className="h-5 w-5 shrink-0 text-white/90" strokeWidth={2.25} />
                  <span className="line-clamp-2">More</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                  Project tools
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {MORE_GROUPS_FILTERED.map((g, gi) => (
                  <div key={g.label}>
                    {gi > 0 && <DropdownMenuSeparator />}
                    <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      {g.label}
                    </DropdownMenuLabel>
                    {g.items.map((m) => (
                      <DropdownMenuItem key={m.to} asChild>
                        <Link to={m.to}>
                          <m.icon className="mr-2 h-3.5 w-3.5" /> {m.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setBriefOpen(true); }}>
                  <Compass className="mr-2 h-3.5 w-3.5" /> Project initiation pack
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setMarketingOpen(true); }}>
                  <Camera className="mr-2 h-3.5 w-3.5" /> Marketing export
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                      Admin
                    </DropdownMenuLabel>
                    {ADMIN_LINKS.map((m) => (
                      <DropdownMenuItem key={m.to} asChild>
                        <Link to={m.to}>
                          <m.icon className="mr-2 h-3.5 w-3.5" /> {m.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="mt-2 text-[10px] leading-relaxed text-white/55">
            Home · Inbox · Tasks stay put. The next 3 tiles adapt to your current phase
            <span className="text-white/75"> ({phaseLabel})</span>. Everything else lives under More.
          </div>

          {/* Live phase progress card — dynamic items per phase. */}
          <div className="mt-8">
            <PhaseProgressCard compact={isMobile} />
          </div>

          {/* Bottom controls: Pause · Switch · Sign out — visually quieter. */}
          <div className="mt-auto pt-6">
            <div className="space-y-1 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setPauseOpen(true)}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <PauseCircle className="h-3.5 w-3.5" /> Pause project
              </button>
              <Link
                to="/app/projects"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <FolderKanban className="h-3.5 w-3.5" /> Switch project
              </Link>
              <Link
                to="/app/account"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <UserRound className="h-3.5 w-3.5" /> Account & delete account
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>

            <Link
              to="/app/gemini"
              className="mt-3 flex items-center justify-center gap-1 rounded px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-white/45 transition hover:text-white/70"
              title="Learn how Atlas uses Google Gemini"
            >
              <Sparkles className="h-2.5 w-2.5 text-accent-orange/80" />
              Powered by Google Gemini
            </Link>
          </div>
        </aside>

        <main
          ref={mainRef}
          className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 md:px-10 md:py-12 scroll-mt-4"
        >
          {/* Always reserve the back-button slot so navigating between the
              Home dashboard (no back button) and any other page doesn't shift
              content down by a row and cause a visible flash. */}
          <div className="mb-6 h-5">
            {pathname !== "/app" && (
              <button
                type="button"
                onClick={() => router.history.back()}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}
          </div>
          {firstTaskRequired &&
          !FIRST_TASK_OPEN_ROUTES.has(pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname) &&
          pathname.startsWith("/app/") ? (
            <FirstTaskGate moduleName={labelForRoute(pathname)} />
          ) : isPremiumWorkspaceRoute(pathname) ? (
            <LockedModuleGate>
              <Outlet />
            </LockedModuleGate>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
      {active && <LearningDrawer />}
      {active && (
        <MarketingExport open={marketingOpen} onOpenChange={setMarketingOpen} floating={false} />
      )}
      <PauseProjectDialog open={pauseOpen} onOpenChange={setPauseOpen} />
      <PaymentSuccessDialog />
      <ProjectInitiationPack open={briefOpen} onOpenChange={setBriefOpen} />
    </div>
  );
}