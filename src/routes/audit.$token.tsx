import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Copy,
  ExternalLink,
  Loader2,
  Printer,
  Radar,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AuditShell } from "@/components/audit/audit-shell";
import { Button } from "@/components/ui/button";
import {
  getComplianceAudit,
  runComplianceAudit,
  type AuditReport,
} from "@/lib/compliance-audit.functions";
import { riskBand, severities, type AuditFinding, type Severity } from "@/lib/compliance-audit-rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/audit/$token")({
  head: () => ({
    meta: [
      { title: "Compliance Audit Report — MedAttract" },
      { name: "description", content: "Private website compliance audit report prepared by MedAttract." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Compliance Audit Report — MedAttract" },
      { property: "og:description", content: "A private website compliance audit report from MedAttract." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuditReportPage,
});

const RUNNING = new Set(["queued", "scanning", "reviewing"]);

function AuditReportPage() {
  const { token } = Route.useParams();
  const fetchReport = useServerFn(getComplianceAudit);
  const run = useServerFn(runComplianceAudit);
  const kicked = useRef(false);
  const [retrying, setRetrying] = useState(false);

  const query = useQuery({
    queryKey: ["compliance-audit", token],
    queryFn: () => fetchReport({ data: { token } }),
    refetchInterval: (q) => (q.state.data && RUNNING.has(q.state.data.status) ? 2500 : false),
  });
  const report = query.data;

  // Kick off (or resume) the audit once per visit. The server ignores duplicate calls.
  useEffect(() => {
    if (!report || kicked.current) return;
    if (report.status === "complete" || report.status === "failed") return;
    kicked.current = true;
    run({ data: { token } })
      .catch(() => undefined)
      .finally(() => void query.refetch());
  }, [report, run, token, query]);

  async function retry() {
    setRetrying(true);
    const pending = run({ data: { token } }).catch(() => undefined);
    setTimeout(() => void query.refetch(), 600);
    await pending;
    await query.refetch();
    setRetrying(false);
  }

  return (
    <AuditShell>
      <div className="mx-auto max-w-6xl px-5 py-10 lg:px-8 lg:py-14">
        {query.isPending ? (
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading report…
          </div>
        ) : query.isError ? (
          <Notice title="We couldn’t load this report" copy="Refresh the page in a moment." />
        ) : !report ? (
          <Notice
            title="Report not found"
            copy="This link may be mistyped. Start a new audit to get a fresh report."
            action
          />
        ) : report.status === "complete" ? (
          <CompletedReport report={report} />
        ) : (
          <LiveProgress report={report} onRetry={retry} retrying={retrying} />
        )}
      </div>
    </AuditShell>
  );
}

function Notice({ title, copy, action }: { title: string; copy: string; action?: boolean }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-border bg-card p-8 text-center shadow-clinical">
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{copy}</p>
      {action && (
        <Button className="mt-6" asChild>
          <Link to="/audit">Start a new audit <ArrowRight /></Link>
        </Button>
      )}
    </div>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function pathOf(url: string) {
  try {
    const u = new URL(url);
    return u.pathname === "/" ? "Homepage" : u.pathname;
  } catch {
    return url;
  }
}

// ---------- Live progress ----------

function LiveProgress({
  report,
  onRetry,
  retrying,
}: {
  report: AuditReport;
  onRetry: () => void;
  retrying: boolean;
}) {
  const failed = report.status === "failed";
  const stepIndex = report.status === "reviewing" ? 2 : 0;
  const steps = [
    "Loading your website and key pages",
    "Detecting tracking pixels and session recording",
    "Reviewing claims against Meta, Google and FDA/FTC rules",
    "Scoring and writing your fixes",
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
        {failed ? "Audit paused" : "Live audit in progress"}
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">{report.clinicName}</h1>
      <a href={report.websiteUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        {hostOf(report.websiteUrl)} <ExternalLink className="h-3.5 w-3.5" />
      </a>

      {failed ? (
        <div className="mt-8 rounded-xl border border-coral-alert/30 bg-coral-alert/5 p-6">
          <div className="flex gap-3">
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-coral-alert" />
            <div>
              <p className="font-semibold">{report.error ?? "The audit stopped before it finished."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={onRetry} disabled={retrying}>
                  {retrying ? <Loader2 className="animate-spin" /> : <RotateCcw />} Retry audit
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/audit">Use a different website</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ol className="mt-8 space-y-3" aria-live="polite">
          {steps.map((label, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            return (
              <li
                key={label}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-4 transition-colors",
                  done ? "border-emerald-clinical/30 bg-emerald-clinical/5" : active ? "border-primary/40 bg-card shadow-clinical" : "border-border bg-card/60 text-muted-foreground",
                )}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-high">
                  {done ? <Check className="h-4 w-4 text-emerald-clinical" /> : active ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <span className="text-xs font-bold">{i + 1}</span>}
                </span>
                <span className="text-sm font-semibold">{label}</span>
              </li>
            );
          })}
        </ol>
      )}

      {!failed && <p className="mt-4 text-sm text-muted-foreground">{report.stage}…</p>}

      {report.pagesScanned.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5 shadow-clinical">
            <h2 className="font-display text-sm font-bold">Pages scanned</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {report.pagesScanned.map((p) => (
                <li key={p.url} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-clinical" />
                  <span className="truncate">{pathOf(p.url)}</span>
                </li>
              ))}
            </ul>
          </div>
          <TrackingCard tracking={report.tracking} />
        </div>
      )}
      <p className="mt-8 text-xs text-muted-foreground">
        You can close this page — bookmark the link to come back to your report.
      </p>
    </div>
  );
}

// ---------- Completed report ----------

const severityStyle: Record<Severity, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-coral-alert/15 text-coral-alert",
  medium: "bg-iris/15 text-iris",
  low: "bg-surface-high text-muted-foreground",
};

const bandStyle = {
  good: "text-emerald-clinical",
  watch: "text-primary",
  warn: "text-coral-alert",
  critical: "text-destructive",
} as const;

function CompletedReport({ report }: { report: AuditReport }) {
  const score = report.score ?? 0;
  const band = riskBand(score);
  const counts = severities.map((s) => [s, report.findings.filter((f) => f.severity === s).length] as const);
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const mailto = `mailto:hello@medattract.com?subject=${encodeURIComponent(`Full $497 compliance audit — ${report.clinicName}`)}&body=${encodeURIComponent(`Hi MedAttract,\n\nI'd like the full compliance audit (ad accounts + recorded walkthrough) for ${report.clinicName}.\n\nWebsite report: ${shareUrl}\n\nThanks,\n${report.contactName}`)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Report link copied");
    } catch {
      toast.error("Copy failed — use your browser’s address bar instead.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Website compliance audit</p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{report.clinicName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <a href={report.websiteUrl} target="_blank" rel="noreferrer" className="hover:text-foreground">{hostOf(report.websiteUrl)}</a>
            {" · "}
            {report.businessType}
            {" · "}
            {new Date(report.completedAt ?? report.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={copyLink}><Copy /> Copy link</Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Save PDF</Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="rounded-xl border border-border bg-card p-6 shadow-clinical">
          <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Compliance score</div>
          <div className="mt-2 flex items-end gap-1">
            <span className={cn("font-display text-6xl font-bold tabular-nums", bandStyle[band.tone])} data-testid="audit-score">{score}</span>
            <span className="pb-2 text-sm text-muted-foreground">/100</span>
          </div>
          <div className={cn("mt-1 font-semibold", bandStyle[band.tone])}>{band.label}</div>
          <div className="mt-5 grid grid-cols-4 gap-2 text-center">
            {counts.map(([s, n]) => (
              <div key={s} className="rounded-md bg-surface-low py-2">
                <div className="font-display text-lg font-bold tabular-nums">{n}</div>
                <div className="text-[10px] font-bold uppercase text-muted-foreground">{s}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-clinical">
          <h2 className="font-display text-lg font-bold">Summary</h2>
          <p className="mt-2 leading-7 text-muted-foreground">{report.summary}</p>
          {report.nextSteps.length > 0 && (
            <>
              <h3 className="mt-5 text-xs font-bold uppercase tracking-wide text-muted-foreground">Fix these first</h3>
              <ol className="mt-2 space-y-2 text-sm">
                {report.nextSteps.map((step, i) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <TrackingCard tracking={report.tracking} />
        <div className="rounded-xl border border-border bg-card p-5 shadow-clinical">
          <h2 className="font-display text-sm font-bold">What you’re doing right</h2>
          {report.strengths.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {report.strengths.map((s) => (
                <li key={s} className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-clinical" />{s}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Nothing stood out yet — the fixes below will change that.</p>
          )}
          <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
            {report.pagesScanned.length} pages scanned: {report.pagesScanned.map((p) => pathOf(p.url)).join(", ")}
          </p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">Findings ({report.findings.length})</h2>
        {report.findings.length === 0 ? (
          <p className="mt-3 text-muted-foreground">No issues found on the pages we scanned. Nice work.</p>
        ) : (
          <div className="mt-5 space-y-3">
            {report.findings.map((f, i) => <FindingCard key={`${f.title}-${i}`} finding={f} />)}
          </div>
        )}
      </section>

      <section className="mt-12 rounded-xl bg-primary p-7 text-primary-foreground shadow-glow-primary print:hidden md:p-10">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-laser">Full compliance audit · $497</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Want your ad accounts reviewed and these fixed?</h2>
            <p className="mt-2 max-w-2xl text-primary-foreground/75">
              The full audit adds your Meta and Google ad accounts, conversion tracking, asset ownership, a 20–30 minute recorded walkthrough, and an agency-ready fix document.
            </p>
          </div>
          <Button size="lg" className="bg-laser text-secondary-foreground hover:bg-laser/90" asChild>
            <a href={mailto}>Request full audit <ArrowRight /></a>
          </Button>
        </div>
      </section>
      <p className="mt-6 text-xs text-muted-foreground">
        Automated first-pass review of publicly visible pages, checked against platform policies and FDA/FTC guidance. Not legal advice. Content loaded only after interaction (pop-ups, booking widgets) may not be included.
      </p>
    </div>
  );
}

function TrackingCard({ tracking }: { tracking: AuditReport["tracking"] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-clinical">
      <h2 className="flex items-center gap-2 font-display text-sm font-bold"><Radar className="h-4 w-4 text-primary" /> Tracking on your site</h2>
      {tracking.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No ad pixels or session recording detected on scanned pages.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {tracking.map((t) => (
            <li key={t.name} className="flex items-center justify-between gap-3">
              <span className="font-medium">{t.name}</span>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", t.kind === "analytics" ? "bg-surface-high text-muted-foreground" : "bg-coral-alert/15 text-coral-alert")}>
                {t.kind} · {t.pages.length} page{t.pages.length === 1 ? "" : "s"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FindingCard({ finding }: { finding: AuditFinding }) {
  return (
    <article className="break-inside-avoid rounded-xl border border-border bg-card p-5 shadow-clinical">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase", severityStyle[finding.severity])}>{finding.severity}</span>
        <span className="text-xs font-semibold text-muted-foreground">{finding.category}</span>
        <span className="text-xs text-muted-foreground">· {pathOf(finding.page_url)}</span>
      </div>
      <h3 className="mt-2 font-display text-lg font-bold">{finding.title}</h3>
      {finding.evidence && (
        <blockquote className="mt-3 border-l-2 border-coral-alert/60 bg-surface-low px-4 py-2 text-sm italic">“{finding.evidence}”</blockquote>
      )}
      <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Why it matters</div>
          <p className="mt-1 leading-6">{finding.why_it_matters}</p>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-primary">How to fix</div>
          <p className="mt-1 leading-6">{finding.fix}</p>
        </div>
      </div>
    </article>
  );
}
