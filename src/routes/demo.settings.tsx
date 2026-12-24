import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Plug,
  Building2,
  Users,
  Bell,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Circle,
  RefreshCw,
  Search,
  ShieldCheck,
  RotateCcw,
  Plus,
  Trash2,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { integrationCategories, integrationSummary } from "@/lib/demo-data";
import { businessTypes } from "@/lib/business-types";
import { getVertical } from "@/lib/verticals";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { EditableCard, FieldRows } from "@/components/demo/editable-card";
import { useDemoSettings, type TeamMember, type Field } from "@/lib/demo-settings";
import { MarketingMarketplace, PlanComparison } from "@/components/demo/marketing-marketplace";


export const Route = createFileRoute("/demo/settings")({
  head: () => ({
    meta: [
      { title: "Settings & Integrations — MedAttract Demo" },
      {
        name: "description",
        content:
          "Edit clinic settings and integrations, shop self-serve marketing services, and compare MedAttract plans.",
      },
      { property: "og:title", content: "Settings & Integrations — MedAttract Demo" },
      {
        property: "og:description",
        content: "Booking, ads, calls, payments and reviews in one connected pipeline.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const sections = [
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "marketing", label: "Marketing", icon: Store },
  { id: "clinic", label: "Clinic Profile", icon: Building2 },
  { id: "team", label: "Team & Nurses", icon: Users },
  { id: "alerts", label: "Alerts & Reports", icon: Bell },
  { id: "compliance", label: "Compliance & Badges", icon: ShieldCheck },
  { id: "billing", label: "Plan & Billing", icon: CreditCard },
] as const;

type SectionId = (typeof sections)[number]["id"];

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Connected"
      ? "bg-emerald-clinical/10 text-emerald-clinical"
      : status === "Action needed"
        ? "bg-coral-alert/10 text-coral-alert"
        : "bg-surface-high text-muted-foreground";
  const Icon =
    status === "Connected" ? CheckCircle2 : status === "Action needed" ? AlertTriangle : Circle;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
        tone
      )}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

function SettingsPage() {
  const [active, setActive] = useState<SectionId>("integrations");
  const [query, setQuery] = useState("");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const { settings, vertical, update, setBusinessType, reset } = useDemoSettings();

  const statusOf = (name: string, fallback: string) => overrides[name] ?? fallback;

  const toggle = (name: string, current: string) => {
    const next = current === "Connected" ? "Not connected" : "Connected";
    setOverrides((o) => ({ ...o, [name]: next }));
    toast.success(next === "Connected" ? `${name} connected` : `${name} disconnected`);
  };

  const categories = integrationCategories.map((cat) =>
    cat.category === "Booking & EMR"
      ? { ...cat, why: vertical.integrations.bookingWhy, items: vertical.integrations.booking }
      : {
          ...cat,
          items: cat.items.map((item) =>
            item.name === "Instagram & Facebook DMs" ? { ...item, issue: vertical.integrations.dmIssue } : item
          ),
        }
  );

  const filtered = categories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (i) =>
          i.name.toLowerCase().includes(query.toLowerCase()) ||
          i.detail.toLowerCase().includes(query.toLowerCase())
      ),
    }))
    .filter((cat) => cat.items.length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {settings.clinic[0]?.value} · workspace configuration, data sources and reporting
            preferences.
          </p>
        </div>
        <button
          onClick={() => {
            reset();
            toast.success("Demo settings restored to defaults");
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-[13px] font-semibold shadow-clinical hover:bg-accent"
        >
          <RotateCcw className="h-4 w-4 text-laser" />
          Reset demo settings
        </button>
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActive(s.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors",
              active === s.id
                ? "bg-primary text-primary-foreground shadow-glow-primary"
                : "border border-border bg-card text-muted-foreground shadow-clinical hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <s.icon className="h-4 w-4" />
            {s.id === "team" ? `Team & ${vertical.terms.staffPlural.replace(/^./, (c) => c.toUpperCase())}` : s.label}
          </button>
        ))}
      </div>

      {active === "integrations" && (
        <div className="flex flex-col gap-5">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {integrationSummary.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-border/60 bg-card p-4 shadow-clinical"
              >
                <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  {s.label}
                </div>
                <div
                  className={cn(
                    "mt-1 font-display text-2xl font-bold tabular-nums",
                    s.tone === "warn" && "text-coral-alert",
                    s.tone === "good" && "text-emerald-clinical"
                  )}
                >
                  {s.value}
                </div>
                <div className="mt-0.5 text-[12px] leading-4 text-muted-foreground">{s.note}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold">Integrations</h2>
                <p className="mt-1 max-w-2xl text-[13px] text-muted-foreground">
                  Cost per {vertical.terms.attendedSingular} only works if bookings, arrivals and payments flow back
                  in. Connect the systems that already run your clinic.
                </p>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search integrations"
                  className="h-10 w-full rounded-xl border border-border bg-surface-low pl-9 pr-3 text-[13px] outline-none placeholder:text-muted-foreground focus:border-laser/60 sm:w-64"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-6">
              {filtered.map((cat) => (
                <div key={cat.category}>
                  <div className="mb-1 flex items-baseline gap-2">
                    <h3 className="font-display text-[15px] font-semibold">{cat.category}</h3>
                    <span className="text-[12px] text-muted-foreground">{cat.why}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                    {cat.items.map((item) => {
                      const status = statusOf(item.name, item.status);
                      return (
                        <div
                          key={item.name}
                          className="flex items-start justify-between gap-4 rounded-xl bg-surface-low p-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[14px] font-semibold">{item.name}</span>
                              <StatusPill status={status} />
                            </div>
                            <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                              {item.detail}
                            </p>
                            {status === "Connected" && item.synced && (
                              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                <RefreshCw className="h-3 w-3" />
                                Last sync {item.synced}
                              </p>
                            )}
                            {status === "Action needed" && (
                              <p className="mt-1 text-[11px] font-semibold text-coral-alert">
                                {item.issue}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => toggle(item.name, status)}
                            className={cn(
                              "shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors",
                              status === "Connected"
                                ? "border border-border bg-card text-muted-foreground hover:bg-accent"
                                : "bg-primary text-primary-foreground hover:opacity-90"
                            )}
                          >
                            {status === "Connected"
                              ? "Manage"
                              : status === "Action needed"
                                ? "Reconnect"
                                : "Connect"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="text-[13px] text-muted-foreground">
                  No integrations match "{query}".
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-glow-primary">
            <h2 className="font-display text-lg font-semibold">Why arrival data matters most</h2>
            <p className="mt-1 max-w-3xl text-[14px] leading-6 opacity-90">
              {vertical.integrations.arrivalNote}
            </p>
          </div>
        </div>
      )}

      {active === "marketing" && <MarketingMarketplace />}

      {active === "clinic" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical lg:col-span-2">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-laser-soft text-secondary-foreground"><Store className="h-4 w-4" /></div>
              <div className="flex-1">
                <h2 className="font-display text-lg font-semibold">Business type</h2>
                <p className="mt-1 text-[13px] text-muted-foreground">Sets the service language, benchmarks and reporting emphasis across your workspace.</p>
                <label className="mt-4 block text-[11px] font-bold uppercase text-muted-foreground" htmlFor="business-type">Primary business type</label>
                <select id="business-type" value={settings.businessType} onChange={(event) => { setBusinessType(event.target.value); toast.success(`Switched to ${getVertical(event.target.value).clinic.name} sample data`, { description: "Every dashboard page now uses this business type. Anything you edited yourself was kept." }); }} className="mt-2 h-11 w-full rounded-xl border border-border bg-surface-low px-3 text-[13px] font-semibold outline-none focus:border-laser/60">
                  {businessTypes.map((type, index) => <option key={type} value={type}>{index + 1}. {type}</option>)}
                </select>
              </div>
            </div>
          </div>
          <EditableCard
            title="Clinic Profile"
            description="Used across every report header and owner email."
            value={settings.clinic}
            onSave={(clinic) => update({ clinic })}
            savedMessage="Clinic profile saved"
          >
            {({ draft, setDraft, editing }) => (
              <FieldRows rows={draft} editing={editing} onChange={setDraft} />
            )}
          </EditableCard>

          <EditableCard
            title={vertical.terms.menuTitle}
            description="Menu prices feed average ticket, revenue attribution and package math."
            value={settings.menu}
            onSave={(menu) => update({ menu })}
            savedMessage="Menu saved"
          >
            {({ draft, setDraft, editing }) => (
              <div className="flex flex-col gap-2">
                <MenuRows rows={draft} editing={editing} onChange={setDraft} />
                {editing && (
                  <button
                    onClick={() => setDraft([...draft, { label: vertical.terms.newMenuItem, value: "$0" }])}
                    className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border px-3 py-2.5 text-[12px] font-semibold text-muted-foreground hover:bg-accent"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add menu item
                  </button>
                )}
              </div>
            )}
          </EditableCard>
        </div>
      )}

      {active === "team" && (
        <EditableCard
          title={`Team & ${vertical.terms.staffPlural.replace(/^./, (c) => c.toUpperCase())}`}
          description={`${vertical.terms.staff} capacity drives available slots and utilization targets.`}
          value={settings.team}
          onSave={(team) => update({ team })}
          savedMessage="Team roster saved"
        >
          {({ draft, setDraft, editing }) => (
            <div className="flex flex-col gap-2">
              {draft.map((m, i) => {
                const set = (patch: Partial<TeamMember>) =>
                  setDraft(draft.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
                return (
                  <div
                    key={`${m.name}-${i}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-low px-4 py-3"
                  >
                    {editing ? (
                      <>
                        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
                          <input
                            value={m.name}
                            onChange={(e) => set({ name: e.target.value })}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-[13px] font-semibold outline-none focus:border-laser/60"
                          />
                          <input
                            value={m.role}
                            onChange={(e) => set({ role: e.target.value })}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-[13px] outline-none focus:border-laser/60"
                          />
                          <input
                            value={m.note}
                            onChange={(e) => set({ note: e.target.value })}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-[13px] outline-none focus:border-laser/60"
                          />
                        </div>
                        <button
                          onClick={() => setDraft(draft.filter((_, idx) => idx !== i))}
                          aria-label={`Remove ${m.name}`}
                          className="rounded-lg border border-border bg-card p-2 text-coral-alert hover:bg-accent"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <div>
                          <div className="text-[14px] font-semibold">{m.name}</div>
                          <div className="text-[12px] text-muted-foreground">{m.role}</div>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[12px] font-semibold",
                            m.tone === "warn"
                              ? "bg-coral-alert/10 text-coral-alert"
                              : "bg-emerald-clinical/10 text-emerald-clinical"
                          )}
                        >
                          {m.note}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
              {editing && (
                <button
                  onClick={() =>
                    setDraft([
                      ...draft,
                      { name: "New team member", role: "Role", note: "Hours / utilization", tone: "ok" },
                    ])
                  }
                  className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border px-3 py-2.5 text-[12px] font-semibold text-muted-foreground hover:bg-accent"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add team member
                </button>
              )}
            </div>
          )}
        </EditableCard>
      )}

      {active === "alerts" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <EditableCard
            title="Alert Thresholds"
            description="You get pinged when a number crosses the line, not at the end of the month."
            value={settings.thresholds}
            onSave={(thresholds) => update({ thresholds })}
            savedMessage="Alert thresholds saved"
          >
            {({ draft, setDraft, editing }) => (
              <FieldRows rows={draft} editing={editing} onChange={setDraft} />
            )}
          </EditableCard>

          <EditableCard
            title="Owner Reports"
            description={`Plain-language summaries — spend, ${vertical.terms.attended.toLowerCase()}, ${vertical.terms.recurring.toLowerCase()} conversion, and what changed.`}
            value={settings.reports}
            onSave={(reports) => update({ reports })}
            savedMessage="Report schedule saved"
          >
            {({ draft, setDraft, editing }) => (
              <FieldRows rows={draft} editing={editing} onChange={setDraft} editableLabels />
            )}
          </EditableCard>
        </div>
      )}

      {active === "compliance" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <h2 className="font-display text-lg font-semibold">Trust Badges</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Only display claims you can back up. Not every clinic carries a HIPAA certification —
              switch it off and the badge disappears everywhere in the app.
            </p>
            <div className="mt-4 flex items-start justify-between gap-4 rounded-xl bg-surface-low p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className={cn(
                      "h-4 w-4",
                      settings.hipaaCertified ? "text-laser" : "text-muted-foreground"
                    )}
                  />
                  <span className="text-[14px] font-semibold">Show "HIPAA Certified" badge</span>
                </div>
                <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                  Appears in the top bar of every page. Currently{" "}
                  <span className="font-semibold">
                    {settings.hipaaCertified ? "visible" : "hidden"}
                  </span>
                  .
                </p>
              </div>
              <Switch
                checked={settings.hipaaCertified}
                onCheckedChange={(checked) => {
                  update({ hipaaCertified: checked });
                  toast.success(
                    checked ? "HIPAA badge is now showing" : "HIPAA badge is now hidden"
                  );
                }}
                aria-label="Show HIPAA Certified badge"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
            <h2 className="font-display text-lg font-semibold">What stays on regardless</h2>
            <ul className="mt-3 flex flex-col gap-2 text-[13px] text-muted-foreground">
              {[
                "PHI is scrubbed from ad-platform events in the browser",
                "Audit trail of every compliance-relevant action",
                "Call recording consent language on tracked numbers",
                "Role-based access for front desk vs. owner",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2 rounded-xl bg-surface-low px-4 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-clinical" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {active === "billing" && (
        <PlanComparison />
      )}
    </div>
  );
}

function MenuRows({
  rows,
  editing,
  onChange,
}: {
  rows: Field[];
  editing: boolean;
  onChange: (rows: Field[]) => void;
}) {
  const set = (i: number, patch: Partial<Field>) =>
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <>
      {rows.map((row, i) => (
        <div
          key={`${row.label}-${i}`}
          className="flex items-center justify-between gap-2 rounded-xl bg-surface-low px-4 py-3 text-[13px]"
        >
          {editing ? (
            <>
              <input
                value={row.label}
                onChange={(e) => set(i, { label: e.target.value })}
                className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-[13px] outline-none focus:border-laser/60"
              />
              <input
                value={row.value}
                onChange={(e) => set(i, { value: e.target.value })}
                className="h-9 w-20 rounded-lg border border-border bg-card px-2 text-right text-[13px] font-semibold outline-none focus:border-laser/60"
              />
              <button
                onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
                aria-label={`Remove ${row.label}`}
                className="rounded-lg border border-border bg-card p-2 text-coral-alert hover:bg-accent"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <span>{row.label}</span>
              <span className="font-display font-bold tabular-nums">{row.value}</span>
            </>
          )}
        </div>
      ))}
    </>
  );
}
