import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, FileDown } from "lucide-react";
import { toast } from "sonner";
import { PeriodPicker } from "@/components/demo/period-picker";
import { formatRange, rangeLabel, useDemoSettings } from "@/lib/demo-settings";

export const Route = createFileRoute("/demo/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Attribution — MedAttract Demo" },
      {
        name: "description",
        content:
          "Attribution flow from lead to member, revenue by channel, and revenue per patient with prior-year seasonality overlaid.",
      },
      { property: "og:title", content: "Reports & Attribution — MedAttract Demo" },
      {
        property: "og:description",
        content: "Every dollar traced from impression to attended visit to recurring revenue.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { settings, vertical } = useDemoSettings();
  const { sankeyFlows, revenueByMonth, revenueByChannel } = vertical.reports;
  const maxRevenue = Math.max(...revenueByMonth.map((m) => m.value));
  const maxFlow = Math.max(...sankeyFlows.map((f) => f.value));
  const maxPct = Math.max(...revenueByChannel.map((c) => c.pct));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            Reports &amp; Attribution
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {vertical.reports.intro}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker />
          <button
            onClick={() =>
              toast.success(
                `Owner report queued for ${formatRange(settings.range)} — sample export only.`
              )
            }
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-[13px] font-semibold shadow-clinical hover:bg-accent"
          >
            <FileDown className="h-4 w-4 text-laser" />
            Export owner report (PDF)
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card px-5 py-4 text-[13px] shadow-clinical">
        <span className="font-semibold">Reporting period:</span>{" "}
        <span className="tabular-nums">{formatRange(settings.range)}</span>{" "}
        <span className="text-muted-foreground">
          ({rangeLabel(settings.range)}) — change the dates any time from the period picker above.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Sankey-style flow */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Attribution Flow</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            Where leads originate and where they land. Width = volume.
          </p>
          <div className="flex flex-col gap-2.5">
            {sankeyFlows.map((f) => (
              <div key={`${f.from}-${f.to}`} className="flex items-center gap-3">
                <span className="w-32 shrink-0 text-right text-[12px] font-semibold text-muted-foreground">
                  {f.from}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-laser" />
                <div
                  className="h-6 min-w-4 rounded-md bg-primary/90"
                  style={{ width: `${Math.max(8, (f.value / maxFlow) * 100)}%` }}
                />
                <span className="shrink-0 text-[12px] font-bold tabular-nums">{f.value}</span>
                <span className="shrink-0 text-[12px] text-muted-foreground">{f.to}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] text-muted-foreground">
            {vertical.reports.flowNote}
          </p>
        </div>

        {/* Revenue by channel */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Revenue Attributed by Channel</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            {vertical.reports.revenueNote}
          </p>
          <div className="flex flex-col gap-3.5">
            {revenueByChannel.map((c) => (
              <div key={c.channel}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">{c.channel}</span>
                  <span className="text-[13px] tabular-nums">
                    <span className="font-bold">${c.revenue.toLocaleString()}</span>{" "}
                    <span className="text-muted-foreground">({c.pct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-highest">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(c.pct / maxPct) * 100}%`,
                      background:
                        "linear-gradient(90deg, oklch(0.435 0.155 261.5), oklch(0.72 0.135 218))",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Seasonality chart */}
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
        <h2 className="font-display text-lg font-semibold">
          Monthly Revenue · Prior-Year Overlay
        </h2>
        <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
          {vertical.reports.seasonalityNote}
        </p>
        <div className="flex h-48 items-end gap-1.5">
          {revenueByMonth.map((m, i) => {
            const isCurrentYear = i >= 5;
            return (
              <div key={`${m.month}-${i}`} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md"
                  style={{
                    height: `${(m.value / maxRevenue) * 100}%`,
                    background: isCurrentYear
                      ? "linear-gradient(180deg, oklch(0.72 0.135 218), oklch(0.435 0.155 261.5))"
                      : "oklch(0.915 0.03 280)",
                  }}
                  title={`${m.month}: $${m.value}k`}
                />
                <span className="text-[9px] text-muted-foreground">{m.month}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-4 text-[12px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> 2026 (current)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-surface-highest" /> 2025 baseline
          </span>
        </div>
      </div>
    </div>
  );
}
