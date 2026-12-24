import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Radar, Star, Share2, Instagram } from "lucide-react";
import { useVertical } from "@/lib/demo-settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/local")({
  head: () => ({
    meta: [
      { title: "Local Dominance — MedAttract Demo" },
      {
        name: "description",
        content:
          "Map pack rankings for your service keywords, Google Business Profile actions, review velocity, referral and partnership bookings.",
      },
      { property: "og:title", content: "Local Dominance — MedAttract Demo" },
      {
        property: "og:description",
        content: "Map pack position is the cheapest booking you will ever buy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LocalPage,
});

function LocalPage() {
  const vertical = useVertical();
  const { mapPackKeywords, localGrid, gbpMetrics, reviews, referralSources, socialMetrics } = vertical.local;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          Local Dominance
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Map pack position, GBP actions, reviews and referral partnerships — the near-zero-cost
          side of your acquisition.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Keyword ranks */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <h2 className="font-display text-lg font-semibold">Map Pack Rankings</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            {vertical.local.keywordsIntro}
          </p>
          <div className="flex flex-col">
            {mapPackKeywords.map((k) => (
              <div
                key={k.keyword}
                className="flex items-center justify-between gap-3 border-b border-border/40 py-3 last:border-0"
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold">{k.keyword}</div>
                  <div className="text-[12px] text-muted-foreground tabular-nums">
                    {k.volume.toLocaleString()} monthly searches
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg font-display text-[14px] font-bold tabular-nums",
                      k.rank <= 3
                        ? "bg-laser-soft text-secondary-foreground"
                        : k.rank <= 5
                          ? "bg-primary-fixed text-primary"
                          : "bg-coral-alert/10 text-coral-alert"
                    )}
                  >
                    {k.rank}
                  </span>
                  <span
                    className={cn(
                      "w-9 text-right text-[12px] font-bold tabular-nums",
                      k.change.startsWith("-")
                        ? "text-coral-alert"
                        : k.change === "0"
                          ? "text-muted-foreground"
                          : "text-emerald-clinical"
                    )}
                  >
                    {k.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grid scanner */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="mb-3 flex items-center gap-2">
            <Radar className="h-5 w-5 text-laser" />
            <h2 className="font-display text-lg font-semibold">Local Grid Scanner</h2>
          </div>
          <p className="mb-4 text-[13px] text-muted-foreground">
            {vertical.local.gridIntro}
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {localGrid.map((rank, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-12 items-center justify-center rounded-lg font-display text-[15px] font-bold tabular-nums",
                  rank <= 3
                    ? "bg-laser-soft text-secondary-foreground"
                    : rank <= 5
                      ? "bg-primary-fixed text-primary"
                      : "bg-coral-alert/10 text-coral-alert"
                )}
                title={`Grid cell ${i + 1}: position ${rank}`}
              >
                {rank}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-muted-foreground">
            Green = top 3 (map pack) · red = off page one. Two north-east cells flagged for GBP
            posts and service-area photos this week.
          </p>
        </div>
      </div>

      {/* GBP */}
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          <h2 className="font-display text-lg font-semibold">Google Business Profile Actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {gbpMetrics.map((m) => (
            <div key={m.label} className="rounded-xl bg-surface-low p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                {m.label}
              </div>
              <div className="mt-1 font-display text-xl font-bold tabular-nums">{m.value}</div>
              <div className="mt-0.5 text-[12px] font-semibold text-emerald-clinical">
                {m.delta}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {reviews.map((r) => (
          <div
            key={r.source}
            className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[15px] font-semibold">{r.source}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-laser-soft px-2.5 py-0.5 text-[12px] font-bold text-secondary-foreground">
                <Star className="h-3 w-3 fill-current" />
                {r.rating}
              </span>
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums">{r.count}</div>
            <p className="mt-1 text-[13px] font-semibold text-emerald-clinical">{r.delta}</p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              {vertical.local.reviewNote}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Referrals */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="mb-3 flex items-center gap-2">
            <Share2 className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold">Referral &amp; Partnership Bookings</h2>
          </div>
          <p className="mb-4 text-[13px] text-muted-foreground">
            {vertical.local.referralIntro}
          </p>
          <div className="flex flex-col gap-2.5">
            {referralSources.map((s) => (
              <div key={s.source} className="rounded-xl bg-surface-low p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold">{s.source}</span>
                  <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-[12px] font-bold text-primary tabular-nums">
                    {s.bookings} booked
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {s.cost} · {s.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Social */}
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="mb-3 flex items-center gap-2">
            <Instagram className="h-5 w-5 text-laser" />
            <h2 className="font-display text-lg font-semibold">Organic Social &amp; SEO</h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {socialMetrics.map((m) => (
              <div
                key={m.label}
                className="flex items-center justify-between rounded-xl bg-surface-low px-4 py-3.5 text-[13px]"
              >
                <span className="text-muted-foreground">{m.label}</span>
                <span className="font-display text-[17px] font-bold tabular-nums">{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
