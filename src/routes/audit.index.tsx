import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  FileWarning,
  Lock,
  Megaphone,
  Radar,
  Search,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { AuditShell } from "@/components/audit/audit-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { businessTypes, type BusinessType } from "@/lib/business-types";
import { startComplianceAudit } from "@/lib/compliance-audit.functions";

export const Route = createFileRoute("/audit/")({
  head: () => ({
    meta: [
      { title: "Free Website Compliance Audit for Clinics — MedAttract" },
      {
        name: "description",
        content:
          "Scan your clinic website for ad-pixel HIPAA risk, FDA/FTC claim problems, and Meta and Google ad policy violations. Live report with exact quotes and fixes.",
      },
      { property: "og:title", content: "Free Website Compliance Audit for Clinics — MedAttract" },
      {
        property: "og:description",
        content:
          "Find what's getting your ads rejected before Meta does. Live compliance report for med spas, GLP-1, IV and cash-pay clinics.",
      },
      { property: "og:url", content: "https://medattract.lovable.app/audit" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://medattract.lovable.app/audit" }],
  }),
  component: AuditStartPage,
});

const checks = [
  {
    icon: Radar,
    title: "HIPAA & tracking",
    copy: "Meta, TikTok and Google pixels on booking or treatment pages, plus session-recording tools that can capture intake forms.",
  },
  {
    icon: FileWarning,
    title: "FDA/FTC claims",
    copy: "Guaranteed results, “no side effects,” compounded GLP-1 language, and testimonials without results-vary disclosures.",
  },
  {
    icon: Megaphone,
    title: "Meta ad policy",
    copy: "Personal-attribute copy (“Struggling with weight?”), body-image language and before/after content that gets accounts restricted.",
  },
  {
    icon: Search,
    title: "Google Ads policy",
    copy: "Prescription brand names in promotional copy, unapproved substances and missing trust signals on landing pages.",
  },
];

const steps = [
  ["Enter your site", "We read your homepage and the pages ads usually point to — services, pricing, booking, results."],
  ["Live scan", "Watch tracking detection and the policy review run in real time. Usually about two minutes."],
  ["Keep the report", "Every issue comes with the exact quote, the page it’s on, why it matters and the fix. Share it with anyone."],
];

function AuditStartPage() {
  const navigate = useNavigate();
  const start = useServerFn(startComplianceAudit);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    clinicName: "",
    contactName: "",
    email: "",
    phone: "",
    websiteUrl: "",
    businessType: businessTypes[0] as BusinessType,
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await start({
        data: { ...form, phone: form.phone.trim() || undefined },
      });
      if (!result.ok) {
        toast.error(result.error);
        setSubmitting(false);
        return;
      }
      await navigate({ to: "/audit/$token", params: { token: result.token } });
    } catch {
      toast.error("Please check the form — every field except phone is required.");
      setSubmitting(false);
    }
  }

  return (
    <AuditShell>
      <section className="relative overflow-hidden border-b border-border bg-surface-low">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:px-8 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 border-l-2 border-laser pl-3 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              Compliance audit · live report
            </p>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] md:text-6xl">
              Find what’s getting your ads rejected — before Meta does.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Enter your website and watch the audit run. You get a scored report covering tracking
              pixels, FDA/FTC claim risk, and Meta and Google policy problems — with exact quotes from
              your pages and how to fix each one.
            </p>
            <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
              {[
                [Lock, "Public pages only — no logins or ad account access"],
                [Eye, "Exact quotes, not vague warnings"],
                [BadgeCheck, "Yours to keep, whether you hire us or not"],
                [ArrowRight, "Upgrade to the full $497 audit with a recorded walkthrough"],
              ].map(([Icon, text]) => {
                const I = Icon as typeof Lock;
                return (
                  <li key={text as string} className="flex gap-2.5">
                    <I className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{text as string}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <form
            onSubmit={onSubmit}
            className="rounded-xl border border-border bg-card p-6 shadow-clinical-float md:p-8"
            aria-label="Start your compliance audit"
          >
            <h2 className="font-display text-xl font-bold">Run your audit</h2>
            <p className="mt-1 text-sm text-muted-foreground">Takes about two minutes. No payment needed.</p>
            <div className="mt-6 grid gap-4">
              <Field id="websiteUrl" label="Clinic website">
                <Input
                  id="websiteUrl"
                  required
                  inputMode="url"
                  placeholder="yourclinic.com"
                  value={form.websiteUrl}
                  onChange={(e) => set("websiteUrl")(e.target.value)}
                />
              </Field>
              <Field id="clinicName" label="Clinic name">
                <Input id="clinicName" required minLength={2} value={form.clinicName} onChange={(e) => set("clinicName")(e.target.value)} />
              </Field>
              <Field id="businessType" label="Business type">
                <select
                  id="businessType"
                  value={form.businessType}
                  onChange={(e) => set("businessType")(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {businessTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="contactName" label="Your name">
                  <Input id="contactName" required minLength={2} autoComplete="name" value={form.contactName} onChange={(e) => set("contactName")(e.target.value)} />
                </Field>
                <Field id="phone" label="Phone (optional)">
                  <Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone")(e.target.value)} />
                </Field>
              </div>
              <Field id="email" label="Email">
                <Input id="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => set("email")(e.target.value)} />
              </Field>
            </div>
            <Button type="submit" size="lg" className="mt-6 h-12 w-full" disabled={submitting}>
              {submitting ? "Starting your audit…" : "Start live audit"} <ArrowRight />
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              We’ll use your email only to follow up about this report.
            </p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 lg:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">What we check</p>
        <h2 className="mt-3 font-display text-3xl font-bold">The four places clinics get burned</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {checks.map((check) => (
            <article key={check.title} className="rounded-lg border border-border bg-card p-5 shadow-clinical">
              <check.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-base font-bold">{check.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{check.copy}</p>
            </article>
          ))}
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map(([title, copy], i) => (
            <div key={title} className="rounded-lg bg-surface-low p-5">
              <span className="font-display text-sm font-bold text-primary">0{i + 1}</span>
              <h3 className="mt-2 font-display text-lg font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </AuditShell>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs font-semibold">
        {label}
      </Label>
      {children}
    </div>
  );
}
