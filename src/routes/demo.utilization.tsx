import { createFileRoute } from "@tanstack/react-router";
import { Armchair, CalendarRange, Activity } from "lucide-react";
import { useVertical } from "@/lib/demo-settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/utilization")({
  head: () => ({
    meta: [
      { title: "Capacity & Utilization — MedAttract Demo" },
      {
        name: "description",
        content:
          "Room, chair and provider utilization, peak versus off-peak fill rates, slot heatmap, and the seasonality index for your clinic.",
      },
      { property: "og:title", content: "Capacity & Utilization — MedAttract Demo" },
      {
        property: "og:description",
        content: "Peak slots are full, off-peak slots are empty. This is where the money is.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UtilizationPage,
});

function fillTone(v: number) {
  if (v >= 85) return "bg-primary text-primary-foreground";
  if (v >= 65) return "bg-laser-soft text-secondary-foreground";
  if (v >= 45) return "bg-primary-fixed text-primary";
  return "bg-coral-alert/10 text-coral-alert";
}

function UtilizationPage() {
  const vertical = useVertical();
  const u = vertical.utilization;
  const utilization = u.data;
  const seasonality = u.seasonality;
  const maxIndex = Math.max(...seasonality.map((s) => s.index));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          {u.pageTitle}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {u.intro}
        </p>
      </div>

      {/* Utilization KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <Armchair className="h-4 w-4 text-primary" /> Overall {vertical.terms.capacity} Utilization
          </div>
          <div className="mt-2 font-display text-4xl font-bold tabular-nums">
            {utilization.overall}%
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-highest">
            <div className="h-full rounded-full bg-laser" style={{ width: `${utilization.overall}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
            {utilization.slotsFilled} of {utilization.slotsAvailable} slots filled ·{" "}
            {utilization.capacityCount} {vertical.terms.capacityPlural}, {utilization.staffCount} {vertical.terms.staffPlural}
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <CalendarRange className="h-4 w-4 text-primary" /> {u.weekdayLabel} vs {u.weekendLabel}
          </div>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-coral-alert tabular-nums">
              {utilization.weekday}%
            </span>
            <span className="text-[13px] text-muted-foreground">{u.weekdayLabel}</span>
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-display text-2xl font-bold text-emerald-clinical tabular-nums">
              {utilization.weekend}%
            </span>
            <span className="text-[13px] text-muted-foreground">{u.weekendLabel}</span>
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground">
            {u.gapNote}
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <Activity className="h-4 w-4 text-primary" /> {vertical.terms.staff} Utilization
          </div>
          <div className="mt-2 font-display text-4xl font-bold tabular-nums">{u.staffUtilization}</div>
          <p className="mt-2 text-[13px] text-muted-foreground">{utilization.staffHours}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {u.staffNote}
          </p>
        </div>
      </div>

      {/* Heatmap */}
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
        <h2 className="font-display text-lg font-semibold">Slot Fill Heatmap</h2>
        <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
          {u.heatmapIntro}
        </p>
        <div className="overflow-x-auto">
          <div className="min-w-[560px]">
            <div className="mb-1.5 grid grid-cols-[56px_repeat(6,1fr)] gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              <span />
              {utilization.heatmap.blocks.map((b) => (
                <span key={b} className="text-center">
                  {b}
                </span>
              ))}
            </div>
            {utilization.heatmap.days.map((day, di) => (
              <div key={day} className="mb-1.5 grid grid-cols-[56px_repeat(6,1fr)] gap-1.5">
                <span className="flex items-center text-[12px] font-semibold text-muted-foreground">
                  {day}
                </span>
                {utilization.heatmap.values[di]!.map((v, bi) => (
                  <div
                    key={bi}
                    className={cn(
                      "flex h-11 items-center justify-center rounded-lg font-display text-[13px] font-bold tabular-nums",
                      fillTone(v)
                    )}
                    title={`${day} ${utilization.heatmap.blocks[bi]}: ${v}% filled`}
                  >
                    {v}%
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 text-[12px] text-muted-foreground">
          {u.heatmapNote}
        </p>
      </div>

      {/* Seasonality */}
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
        <h2 className="font-display text-lg font-semibold">Seasonality Index</h2>
        <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
          {u.seasonalityIntro}
        </p>
        <div className="flex h-44 items-end gap-1.5">
          {seasonality.map((s) => (
            <div key={s.month} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-muted-foreground tabular-nums">
                {s.index}
              </span>
              <div
                className="w-full rounded-t-md"
                style={{
                  height: `${(s.index / maxIndex) * 100}%`,
                  background:
                    s.index >= 100
                      ? "linear-gradient(180deg, oklch(0.72 0.135 218), oklch(0.435 0.155 261.5))"
                      : "oklch(0.915 0.03 280)",
                }}
                title={`${s.month}: index ${s.index}${s.note ? ` — ${s.note}` : ""}`}
              />
              <span className="text-[10px] text-muted-foreground">{s.month}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted-foreground">
          {seasonality
            .filter((s) => s.note)
            .map((s) => (
              <span key={s.month}>
                <span className="font-semibold text-foreground">{s.month}:</span> {s.note}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
