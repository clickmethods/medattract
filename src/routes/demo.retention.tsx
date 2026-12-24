import { createFileRoute } from "@tanstack/react-router";
import { Crown, RefreshCw, HeartHandshake, UserMinus, Wallet } from "lucide-react";
import { useVertical } from "@/lib/demo-settings";

export const Route = createFileRoute("/demo/retention")({
  head: () => ({
    meta: [
      { title: "Retention & Recurring Revenue — MedAttract Demo" },
      {
        name: "description",
        content:
          "Recurring conversion, MRR, churn, one-and-done rate, LTV by patient segment, rebooking recall windows and win-back plays for your clinic.",
      },
      { property: "og:title", content: "Retention & Recurring Revenue — MedAttract Demo" },
      {
        property: "og:description",
        content: "One-and-done patients are a clinic's most expensive habit.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RetentionPage,
});

function RetentionPage() {
  const vertical = useVertical();
  const retention = vertical.retention;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          {retention.pageTitle}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {retention.intro}
        </p>
      </div>

      {/* Membership KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <Crown className="h-4 w-4 text-primary" /> {retention.membership.activeLabel}
          </div>
          <div className="mt-2 font-display text-3xl font-bold tabular-nums">
            {retention.membership.active}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">{retention.membership.note}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <RefreshCw className="h-4 w-4 text-primary" /> {retention.membership.mrrLabel}
          </div>
          <div className="mt-2 font-display text-3xl font-bold tabular-nums">
            {retention.membership.mrr}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Recurring bank — independent of this month's ad spend.
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <Wallet className="h-4 w-4 text-primary" /> Conversion Rate
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-primary tabular-nums">
            {retention.membership.conversionRate}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {retention.membership.enrolledThisMonth} enrolled this month ·{" "}
            {retention.membership.costPerEnrollment} per enrollment
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <HeartHandshake className="h-4 w-4 text-primary" /> Monthly Churn
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-clinical tabular-nums">
            {retention.membership.churn}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Pause-risk outreach fires before cancellation, not after.
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            <UserMinus className="h-4 w-4 text-primary" /> {retention.oneAndDoneLabel}
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-coral-alert tabular-nums">
            {retention.oneAndDone}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {retention.oneAndDoneNote}
          </p>
        </div>
      </div>

      {/* Patient metrics + LTV */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Patient Value &amp; Repeat Behavior</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            Average ticket, visit frequency and banked prepaid revenue.
          </p>
          <div className="flex flex-col">
            {retention.patientMetrics.map((m) => (
              <div
                key={m.label}
                className="flex items-center justify-between gap-3 border-b border-border/40 py-3 text-[13px] last:border-0"
              >
                <span className="text-muted-foreground">{m.label}</span>
                <span className="font-display text-[16px] font-bold tabular-nums">{m.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Lifetime Value by Segment</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            {retention.ltvNote}
          </p>
          <div className="flex flex-col gap-4">
            {retention.ltv.map((s) => (
              <div key={s.segment}>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">{s.segment}</span>
                  <span className="text-[13px] text-muted-foreground tabular-nums">
                    <span className="font-bold text-primary">{s.ltv}</span> LTV · {s.share} of
                    patients
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-highest">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${s.pct}%`,
                      background:
                        "linear-gradient(90deg, oklch(0.435 0.155 261.5), oklch(0.72 0.135 218))",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-primary p-4 text-primary-foreground">
            <div className="text-[11px] font-bold uppercase tracking-wide opacity-80">
              Blended LTV : CAC
            </div>
            <div className="mt-1 font-display text-3xl font-bold tabular-nums">{retention.ltvCac}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Rebook loop */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Recall &amp; Rebooking Windows</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            {retention.rebookIntro}
          </p>
          <div className="flex flex-col gap-4">
            {retention.rebookLoop.map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">{row.label}</span>
                  <span className="text-[13px] font-semibold text-primary tabular-nums">
                    {row.value}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-highest">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${row.pct}%`,
                      background:
                        "linear-gradient(90deg, oklch(0.435 0.155 261.5), oklch(0.72 0.135 218))",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Win-back */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Automated Win-Back</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            Lapsed segments with the exact play running against each — most of them steering into
            open, off-peak slots.
          </p>
          <div className="flex flex-col gap-3">
            {retention.winback.map((seg) => (
              <div key={seg.segment} className="rounded-xl bg-surface-low p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold">{seg.segment}</span>
                  <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-[12px] font-bold text-primary tabular-nums">
                    {seg.size} patients
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-muted-foreground">{seg.action}</p>
                <p className="mt-1.5 text-[13px] font-semibold text-emerald-clinical">
                  {seg.recovered} recovered this quarter
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
