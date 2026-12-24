import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Inbox,
  Megaphone,
  ShieldCheck,
  Repeat,
  BarChart3,
  Armchair,
  MapPin,
  Settings,
  Menu,
  X,
  Shield,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { DemoSettingsProvider, useDemoSettings } from "@/lib/demo-settings";
import { PeriodPicker } from "@/components/demo/period-picker";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "MedAttract Demo — Practice OS Walkthrough" },
      {
        name: "description",
        content:
          "Interactive demo of the MedAttract command center: full-funnel tracking, consult inbox, campaigns, compliance, and retention for cash-pay practices.",
      },
      { property: "og:title", content: "MedAttract Demo — Practice OS Walkthrough" },
      {
        property: "og:description",
        content: "Walk through the MedAttract dashboard with live demo data.",
      },
    ],
  }),
  component: DemoLayout,
});

const nav = [
  { to: "/demo", label: "Executive Snapshot", icon: LayoutDashboard, exact: true },
  { to: "/demo/inbox", label: "Drip Inbox · AI text-back", icon: Inbox },
  { to: "/demo/campaigns", label: "Channels & Creative", icon: Megaphone },
  { to: "/demo/utilization", label: "Chair Utilization", icon: Armchair },
  { to: "/demo/retention", label: "Retention", icon: Repeat },
  { to: "/demo/local", label: "Local Dominance", icon: MapPin },
  { to: "/demo/reports", label: "Reports", icon: BarChart3 },
  { to: "/demo/compliance", label: "Compliance & Ops", icon: ShieldCheck },
  { to: "/demo/settings", label: "Settings", icon: Settings },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { vertical } = useDemoSettings();
  const labelFor = (to: string, fallback: string) =>
    to === "/demo/inbox" ? vertical.terms.inboxNav : to === "/demo/utilization" ? vertical.utilization.navLabel : fallback;
  return (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => {
        const active =
          "exact" in item && item.exact ? pathname === item.to : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-glow-primary"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {labelFor(item.to, item.label)}
          </Link>
        );
      })}
    </nav>
  );
}

function DemoLayout() {
  return (
    <DemoSettingsProvider>
      <DemoShell />
    </DemoSettingsProvider>
  );
}

function DemoShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, vertical } = useDemoSettings();

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />
      {/* Atmospheric glow */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 40% at 50% 0%, oklch(0.94 0.04 220 / 0.5), transparent), radial-gradient(40% 30% at 85% 20%, oklch(0.92 0.05 282 / 0.4), transparent)",
        }}
      />

      {/* Topbar */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-muted-foreground hover:bg-accent lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/demo" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-glow-primary">
                <span className="font-display text-sm font-bold text-primary-foreground">M</span>
              </div>
              <div className="leading-tight">
                <div className="font-display text-[15px] font-bold tracking-tight text-primary">
                  MedAttract
                </div>
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-laser">
                  Intelligence
                </div>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <PeriodPicker className="hidden md:inline-flex" />
            {settings.hipaaCertified && (
              <span className="hidden items-center gap-1.5 rounded-full border border-laser/30 bg-laser-soft px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary-foreground lg:inline-flex">
                <Shield className="h-3 w-3" />
                HIPAA Certified
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-high px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-laser" />
              Demo Data
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-border/60 px-4 py-6 lg:flex">
          <NavLinks />
          <div className="mt-6 rounded-xl bg-surface-low p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Demo walkthrough
            </p>
            <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
              {vertical.demoBlurb} Change the business type in Settings → Clinic Profile to see
              another clinic type. Click every page — nothing is wired to a backend yet.
            </p>
          </div>
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-72 bg-card p-5 shadow-clinical-float">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-[15px] font-bold text-primary">
                  MedAttract Demo
                </span>
                <button
                  className="rounded-lg p-2 text-muted-foreground hover:bg-accent"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        {/* Content */}
        <main className="min-w-0 flex-1 px-5 py-8 md:px-8">
          <div className="mb-4 md:hidden">
            <PeriodPicker className="w-full justify-center" />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
