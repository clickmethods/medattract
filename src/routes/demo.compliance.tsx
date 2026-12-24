import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, ShieldAlert, FileText, ScrollText, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDemoSettings } from "@/lib/demo-settings";

export const Route = createFileRoute("/demo/compliance")({
  head: () => ({
    meta: [
      { title: "Compliance & Ops Health — MedAttract Demo" },
      {
        name: "description",
        content:
          "BAA tracking, PHI guard on ad pixels, ad rejection rate, medical director oversight cost, deposit collection and after-hours capture.",
      },
      { property: "og:title", content: "Compliance & Ops Health — MedAttract Demo" },
      {
        property: "og:description",
        content: "Compliance and operational health built in, not bolted on.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CompliancePage,
});

function CompliancePage() {
  const { settings, vertical } = useDemoSettings();
  const c = vertical.compliance;
  const { complianceItems, auditTrail, opsHealth } = c;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            Compliance &amp; Ops Health
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {c.intro}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {settings.hipaaCertified && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shadow-clinical">
              <ShieldCheck className="h-3.5 w-3.5 text-laser" /> HIPAA Aligned
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shadow-clinical">
            <FileText className="h-3.5 w-3.5 text-laser" /> SOC-2 Controls
          </span>
        </div>
      </div>

      {/* Ops health metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {opsHealth.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-border/60 bg-card p-4 shadow-clinical"
          >
            <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              {m.label}
            </div>
            <div
              className={cn(
                "mt-1 font-display text-2xl font-bold tabular-nums",
                m.tone === "good" && "text-emerald-clinical",
                m.tone === "warn" && "text-coral-alert"
              )}
            >
              {m.value}
            </div>
            <div className="mt-0.5 text-[12px] leading-4 text-muted-foreground">{m.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Controls */}
        <div className="flex flex-col gap-3">
          {complianceItems.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-clinical"
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  item.tone === "ok" ? "bg-laser-soft" : "bg-coral-alert/10"
                )}
              >
                {item.tone === "ok" ? (
                  <ShieldCheck className="h-5 w-5 text-laser" />
                ) : (
                  <ShieldAlert className="h-5 w-5 text-coral-alert" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-[15px] font-semibold">{item.title}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold",
                      item.tone === "ok"
                        ? "bg-emerald-clinical/10 text-emerald-clinical"
                        : "bg-coral-alert/10 text-coral-alert"
                    )}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{item.detail}</p>
                {item.tone === "warn" && (
                  <button
                    onClick={() => toast.success(`Opened flagged items for ${item.title}`)}
                    className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground"
                  >
                    Review flagged items
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {/* Audit trail */}
          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <div className="mb-4 flex items-center gap-2">
              <ScrollText className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-semibold">Audit Trail</h2>
            </div>
            <p className="mb-4 text-[13px] text-muted-foreground">
              Every compliance-relevant event, timestamped and exportable for counsel.
            </p>
            <div className="flex flex-col">
              {auditTrail.map((row) => (
                <div
                  key={row.event}
                  className="flex items-start justify-between gap-4 border-b border-border/40 py-3.5 last:border-0"
                >
                  <div>
                    <div className="text-[14px] font-semibold">{row.event}</div>
                    <div className="mt-0.5 text-[12px] text-muted-foreground">
                      {row.actor} · {row.note}
                    </div>
                  </div>
                  <span className="shrink-0 text-[12px] text-muted-foreground">{row.time}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => toast.success("Audit log export started (sample data)")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-[13px] font-semibold shadow-clinical hover:bg-accent"
            >
              Export audit log (CSV)
            </button>
          </div>

          {/* Oversight */}
          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <div className="mb-2 flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-semibold">{c.oversightTitle}</h2>
            </div>
            <p className="text-[13px] text-muted-foreground">
              {c.oversightIntro}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-surface-low p-4">
                <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  Monthly oversight retainer
                </div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums">{c.oversightRetainer}</div>
              </div>
              <div className="rounded-xl bg-surface-low p-4">
                <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  {c.oversightPerPatientLabel}
                </div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums">{c.oversightPerPatient}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-glow-primary">
        <h2 className="font-display text-lg font-semibold">The rule that matters most</h2>
        <p className="mt-1 max-w-3xl text-[14px] leading-6 opacity-90">
          {c.rule}
        </p>
      </div>
    </div>
  );
}
