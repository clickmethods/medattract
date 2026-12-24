import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp, CircleDollarSign, Landmark, Gauge, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";
import { PeriodPicker } from "@/components/demo/period-picker";
import { ExecutiveTrendChart } from "@/components/demo/executive-trend-chart";
import { formatRange, rangeLabel, useDemoSettings } from "@/lib/demo-settings";

export const Route = createFileRoute("/demo/")({
  head: () => ({
    meta: [
      { title: "Executive Snapshot — MedAttract Demo" },
      {
        name: "description",
        content:
          "Spend, CAC, bookings, attended visits, revenue, recurring enrollments and LTV:CAC for your clinic type — one screen.",
      },
      { property: "og:title", content: "Executive Snapshot — MedAttract Demo" },
      {
        property: "og:description",
        content: "Cost per attended visit and recurring conversion, not vanity leads.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const { settings, vertical } = useDemoSettings();
  const {
    kpis,
    funnel,
    funnelRates,
    pipelineSummary,
    execSnapshot,
    efficiencyMetrics,
    cacBreakdown,
  } = vertical.snapshot;
  const clinicName = settings.clinic[0]?.value ?? vertical.clinic.name;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            {vertical.osName} · Executive Snapshot
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {clinicName} · {vertical.clinic.location} — {rangeLabel(settings.range)} ·{" "}
            {formatRange(settings.range)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker />
          <span className="inline-flex items-center gap-2 rounded-full border border-laser/30 bg-laser-soft px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary-foreground">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-laser" />
            {vertical.pipelineBadge}
          </span>
        </div>
      </div>

      {/* Executive snapshot strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {execSnapshot.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-border/60 bg-card p-4 shadow-clinical"
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              {m.label}
            </div>
            <div
              className={cn(
                "mt-1.5 font-display text-2xl font-bold tabular-nums",
                m.tone === "good" && "text-primary"
              )}
            >
              {m.value}
            </div>
            <div className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{m.sub}</div>
          </div>
        ))}
      </div>

      <ExecutiveTrendChart key={vertical.id} />

      {/* Core KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-5 shadow-clinical"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                {kpi.label}
              </span>
              <span
                className={
                  kpi.badgeTone === "laser"
                    ? "rounded-full bg-laser-soft px-2 py-0.5 text-[11px] font-bold text-secondary-foreground"
                    : "rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-bold text-primary"
                }
              >
                {kpi.badge}
              </span>
            </div>
            <div>
              <div className="font-display text-4xl font-bold tracking-tight tabular-nums">
                {kpi.value}
              </div>
              <div className="mt-1 text-[13px] font-semibold text-primary">{kpi.sub}</div>
            </div>
            {kpi.progress !== undefined && (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-highest">
                <div className="h-full rounded-full bg-laser" style={{ width: `${kpi.progress}%` }} />
              </div>
            )}
            <p className="mt-3 text-[13px] leading-5 text-muted-foreground">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Funnel + revenue summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical lg:col-span-8">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">
                {vertical.snapshot.funnelTitle}
              </h2>
              <p className="text-[13px] text-muted-foreground">
                Every stage with its drop-off, so the leak is visible instead of averaged away
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-laser" />
          </div>
          <div className="mt-4 flex flex-col gap-4">
            {funnel.map((stage, i) => (
              <div key={stage.stage}>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">
                    {i + 1}. {stage.stage}
                  </span>
                  <span className="text-[13px] text-muted-foreground tabular-nums">
                    <span className="font-semibold text-foreground">{stage.value}</span>{" "}
                    ({stage.detail})
                    {stage.dropoff && (
                      <span className="ml-2 font-semibold text-coral-alert">{stage.dropoff}</span>
                    )}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-surface-highest">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${stage.pct}%`,
                      background:
                        "linear-gradient(90deg, oklch(0.435 0.155 261.5), oklch(0.72 0.135 218))",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border/60 pt-4 sm:grid-cols-3">
            {funnelRates.map((r) => (
              <div key={r.label} className="rounded-xl bg-surface-low px-3.5 py-3">
                <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  {r.label}
                </div>
                <div className="mt-0.5 font-display text-[17px] font-bold tabular-nums">
                  {r.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="flex-1 rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <CircleDollarSign className="h-4 w-4 text-primary" /> Total Ad Spend
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums">
              {pipelineSummary.spend}
            </div>
          </div>
          <div className="flex-1 rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <Landmark className="h-4 w-4 text-primary" /> Attributed Revenue
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums">
              {pipelineSummary.revenue}
            </div>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Average ticket {pipelineSummary.avgTicket} · {pipelineSummary.revenuePerNewPatient} per
              new patient
            </p>
          </div>
          <div className="flex-1 rounded-2xl bg-primary p-5 text-primary-foreground shadow-glow-primary">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] opacity-80">
              <Gauge className="h-4 w-4" /> {vertical.snapshot.roasLabel}
            </div>
            <div className="mt-2 font-display text-4xl font-bold tabular-nums">
              {pipelineSummary.roas}
            </div>
            <p className="mt-1 text-[13px] opacity-80">
              {vertical.snapshot.roasNote}
            </p>
          </div>
        </div>
      </div>

      {/* Spend & efficiency */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical lg:col-span-8">
          <h2 className="font-display text-lg font-semibold">Spend &amp; Efficiency</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {vertical.snapshot.efficiencyIntro}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {efficiencyMetrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-surface-low p-4">
                <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  {m.label}
                </div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">{m.value}</div>
                <div className="mt-0.5 text-[12px] text-muted-foreground">{m.note}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical lg:col-span-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold">What's inside CAC</h2>
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Fully loaded, including the costs agencies leave out.
          </p>
          <div className="mt-3 flex flex-col">
            {cacBreakdown.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 border-b border-border/40 py-2.5 text-[13px] last:border-0"
              >
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-semibold tabular-nums">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
