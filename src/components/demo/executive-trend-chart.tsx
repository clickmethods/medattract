import { Activity } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { useVertical } from "@/lib/demo-settings";
import type { TrendRow } from "@/lib/verticals/types";

type SeriesKey = Exclude<keyof TrendRow, "period">;

const seriesStyle: { key: SeriesKey; color: string; format: (value: number) => string }[] = [
  { key: "spend", color: "var(--primary)", format: (value) => `$${value.toLocaleString()}` },
  { key: "cac", color: "var(--coral-alert)", format: (value) => `$${value}` },
  { key: "booked", color: "var(--iris)", format: (value) => value.toString() },
  { key: "attended", color: "var(--laser)", format: (value) => value.toString() },
  { key: "revenue", color: "var(--emerald-clinical)", format: (value) => `$${value.toLocaleString()}` },
  { key: "memberships", color: "var(--foreground)", format: (value) => value.toString() },
  { key: "ltvCac", color: "var(--muted-foreground)", format: (value) => `${value.toFixed(1)} : 1` },
];

type ChartRow = TrendRow & Record<string, number | string>;

export function ExecutiveTrendChart() {
  const vertical = useVertical();
  const { trend, execSnapshot } = vertical.snapshot;

  // Labels come from the snapshot strip so the chart always matches the cards above it.
  const series = seriesStyle.map((item, index) => ({
    ...item,
    label: execSnapshot[index]?.label ?? item.key,
  }));
  const chartConfig = Object.fromEntries(
    series.map((item) => [item.key, { label: item.label, color: item.color }]),
  ) satisfies ChartConfig;

  const baseline = trend[0];
  const chartData: ChartRow[] = trend.map((row) => ({
    ...row,
    ...Object.fromEntries(
      series.map((item) => [
        `${item.key}Index`,
        baseline && baseline[item.key] ? Math.round((row[item.key] / baseline[item.key]) * 1000) / 10 : 100,
      ]),
    ),
  }));
  const indexValues = chartData.flatMap((row) => series.map((item) => Number(row[`${item.key}Index`])));
  const min = Math.floor(Math.min(...indexValues, 100) / 10) * 10 - 5;
  const max = Math.ceil(Math.max(...indexValues, 100) / 10) * 10 + 5;

  function TrendTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ payload?: ChartRow }>; label?: string }) {
    if (!active || !payload?.length) return null;
    const row = payload[0]?.payload;
    if (!row) return null;
    return (
      <div className="min-w-52 rounded-lg border border-border/60 bg-popover p-3 text-xs shadow-clinical-float">
        <p className="mb-2 font-semibold text-popover-foreground">Week of {label}</p>
        <div className="grid gap-1.5">
          {series.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-5">
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
              <span className="font-semibold tabular-nums text-popover-foreground">
                {item.format(row[item.key])}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-border/60 bg-card p-4 shadow-clinical sm:p-5" aria-labelledby="snapshot-trend-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <h2 id="snapshot-trend-title" className="font-display text-base font-semibold sm:text-lg">
              Executive trend
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Weekly movement, indexed to 100 for an apples-to-apples comparison
          </p>
        </div>
        <span className="rounded-full bg-surface-low px-2.5 py-1 text-[10px] font-bold uppercase text-muted-foreground">
          Hover for actual values
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mt-3 h-48 w-full min-w-0 aspect-auto sm:h-56">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="period" tickLine={false} axisLine={false} tickMargin={8} minTickGap={18} />
          <YAxis domain={[min, max]} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
          <ChartTooltip content={<TrendTooltip />} />
          {series.map((item, index) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={`${item.key}Index`}
              name={item.label}
              stroke={`var(--color-${item.key})`}
              strokeWidth={index === 3 || index === 4 ? 2.5 : 1.75}
              strokeDasharray={item.key === "cac" || item.key === "ltvCac" ? "5 4" : undefined}
              dot={false}
              activeDot={{ r: 3 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ChartContainer>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2" aria-label="Trend chart legend">
        {series.map((item) => (
          <div key={item.key} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
          </div>
        ))}
      </div>
    </section>
  );
}
