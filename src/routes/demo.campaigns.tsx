import { createFileRoute } from "@tanstack/react-router";
import { History, Sparkles, MousePointerClick } from "lucide-react";
import { useVertical } from "@/lib/demo-settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/campaigns")({
  head: () => ({
    meta: [
      { title: "Channels & Creative — MedAttract Demo" },
      {
        name: "description",
        content:
          "Channel comparison for your clinic: spend, CPL, cost per booking, show rate, revenue and ROAS, plus creative angle performance.",
      },
      { property: "og:title", content: "Channels & Creative — MedAttract Demo" },
      {
        property: "og:description",
        content: "Which channels and creative angles actually fill your schedule.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CampaignsPage,
});

function CampaignsPage() {
  const vertical = useVertical();
  const { campaigns, changeLog, creativeAngles, landingPages } = vertical.channels;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          Channels &amp; Creative
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {vertical.channels.intro}
        </p>
      </div>

      {/* Channel comparison table */}
      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card shadow-clinical">
        <table className="w-full min-w-[1020px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-border/60 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <th className="px-5 py-3.5">Channel</th>
              <th className="px-4 py-3.5">Spend</th>
              <th className="px-4 py-3.5">Leads</th>
              <th className="px-4 py-3.5">CPL</th>
              <th className="px-4 py-3.5">{vertical.terms.booked}</th>
              <th className="px-4 py-3.5">Cost / Booked</th>
              <th className="px-4 py-3.5">Attended</th>
              <th className="px-4 py-3.5">Show Rate</th>
              <th className="px-4 py-3.5">Cost / Show</th>
              <th className="px-4 py-3.5">Revenue</th>
              <th className="px-4 py-3.5">ROAS</th>
              <th className="px-5 py-3.5 text-right">Trend</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr
                key={c.channel}
                className="border-b border-border/40 last:border-0 hover:bg-surface-low/60"
              >
                <td className="px-5 py-4 font-semibold">{c.channel}</td>
                <td className="px-4 py-4 tabular-nums">{c.spend}</td>
                <td className="px-4 py-4 tabular-nums">{c.leads}</td>
                <td className="px-4 py-4 tabular-nums">{c.cpl}</td>
                <td className="px-4 py-4 font-semibold tabular-nums">{c.booked}</td>
                <td className="px-4 py-4 tabular-nums">{c.cpba}</td>
                <td className="px-4 py-4 font-semibold tabular-nums">{c.attended}</td>
                <td className="px-4 py-4 tabular-nums">{c.showRate}</td>
                <td className="px-4 py-4 font-semibold text-primary tabular-nums">
                  {c.costPerShow}
                </td>
                <td className="px-4 py-4 tabular-nums">{c.revenue}</td>
                <td className="px-4 py-4 tabular-nums">{c.roas}</td>
                <td
                  className={cn(
                    "px-5 py-4 text-right font-semibold tabular-nums",
                    c.trend.startsWith("-") ? "text-coral-alert" : "text-emerald-clinical"
                  )}
                >
                  {c.trend}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Creative angles */}
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-laser" />
          <h2 className="font-display text-lg font-semibold">Creative Performance by Angle</h2>
        </div>
        <p className="mb-4 text-[13px] text-muted-foreground">
          {vertical.channels.creativeIntro}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-border/60 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                <th className="py-3 pr-4">Angle</th>
                <th className="px-4 py-3">Impressions</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">CTR</th>
                <th className="px-4 py-3">Click → Lead</th>
                <th className="px-4 py-3">LP Conv.</th>
                <th className="px-4 py-3">Booked</th>
                <th className="px-4 py-3 text-right">Cost / Show</th>
              </tr>
            </thead>
            <tbody>
              {creativeAngles.map((a) => (
                <tr key={a.angle} className="border-b border-border/40 last:border-0">
                  <td className="py-3.5 pr-4 font-semibold">{a.angle}</td>
                  <td className="px-4 py-3.5 tabular-nums">{a.impressions}</td>
                  <td className="px-4 py-3.5 tabular-nums">{a.clicks.toLocaleString()}</td>
                  <td className="px-4 py-3.5 tabular-nums">{a.ctr}</td>
                  <td className="px-4 py-3.5 tabular-nums">{a.clickToLead}</td>
                  <td className="px-4 py-3.5 tabular-nums">{a.lpConv}</td>
                  <td className="px-4 py-3.5 font-semibold tabular-nums">{a.booked}</td>
                  <td
                    className={cn(
                      "px-4 py-3.5 text-right font-bold tabular-nums",
                      a.tone === "good"
                        ? "text-emerald-clinical"
                        : a.tone === "bad"
                          ? "text-coral-alert"
                          : "text-foreground"
                    )}
                  >
                    {a.costPerShow}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Landing pages */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="mb-3 flex items-center gap-2">
            <MousePointerClick className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold">Landing Page Conversion</h2>
          </div>
          <p className="mb-4 text-[13px] text-muted-foreground">
            Dedicated service pages beat the homepage roughly 4x. Paid traffic should never land on
            the homepage.
          </p>
          <div className="flex flex-col gap-2.5">
            {landingPages.map((p) => (
              <div key={p.page} className="rounded-xl bg-surface-low p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">{p.page}</span>
                  <span className="text-[13px] font-bold text-primary tabular-nums">{p.conv}</span>
                </div>
                <div className="mt-1 text-[12px] text-muted-foreground tabular-nums">
                  {p.sessions.toLocaleString()} sessions · {p.booked} {vertical.terms.bookedSingular}s
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-highest">
                  <div
                    className="h-full rounded-full bg-laser"
                    style={{ width: `${Math.min(100, parseFloat(p.conv) * 6)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Change log */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold">What We Changed Timeline</h2>
          </div>
          <p className="mb-4 text-[13px] text-muted-foreground">
            Every adjustment logged against outcomes — so you can explain the dip (or the win) in
            the monthly meeting.
          </p>
          <div className="flex flex-col gap-0">
            {changeLog.map((entry, i) => (
              <div key={entry.date} className="relative flex gap-4 pb-5 last:pb-0">
                {i < changeLog.length - 1 && (
                  <div className="absolute left-[7px] top-5 h-full w-px bg-border" />
                )}
                <div className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-laser bg-card" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {entry.date}
                  </div>
                  <div className="text-[14px] font-semibold">{entry.title}</div>
                  <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
                    {entry.detail}
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-emerald-clinical">
                    → {entry.result}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
