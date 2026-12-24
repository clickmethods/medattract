import { createServerFn } from "@tanstack/react-start";
import { nanoid } from "nanoid";
import { z } from "zod";
import type { Database, Json } from "@/integrations/supabase/types";
import { businessTypes } from "./business-types";
import {
  normalizeWebsiteUrl,
  type AuditFinding,
  type AuditStatus,
  type TrackerHit,
} from "./compliance-audit-rules";

const STALE_MS = 3 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const StartInput = z.object({
  clinicName: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional(),
  websiteUrl: z.string().trim().min(4).max(500),
  businessType: z.enum(businessTypes),
});

const TokenInput = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{24,64}$/) });

export type AuditReport = {
  token: string;
  clinicName: string;
  contactName: string;
  websiteUrl: string;
  businessType: string;
  status: AuditStatus;
  stage: string;
  score: number | null;
  summary: string | null;
  findings: AuditFinding[];
  strengths: string[];
  nextSteps: string[];
  pagesScanned: { url: string; title: string }[];
  tracking: TrackerHit[];
  error: string | null;
  createdAt: string;
  completedAt: string | null;
};

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

type Row = {
  share_token: string;
  clinic_name: string;
  contact_name: string;
  website_url: string;
  business_type: string;
  status: string;
  stage: string;
  score: number | null;
  summary: string | null;
  findings: unknown;
  strengths: unknown;
  next_steps: unknown;
  pages_scanned: unknown;
  tracking: unknown;
  error: string | null;
  created_at: string;
  completed_at: string | null;
};

const PUBLIC_COLUMNS =
  "share_token, clinic_name, contact_name, website_url, business_type, status, stage, score, summary, findings, strengths, next_steps, pages_scanned, tracking, error, created_at, completed_at";

function toReport(row: Row): AuditReport {
  return {
    token: row.share_token,
    clinicName: row.clinic_name,
    contactName: row.contact_name,
    websiteUrl: row.website_url,
    businessType: row.business_type,
    status: row.status as AuditStatus,
    stage: row.stage,
    score: row.score,
    summary: row.summary,
    findings: (row.findings as AuditFinding[]) ?? [],
    strengths: (row.strengths as string[]) ?? [],
    nextSteps: (row.next_steps as string[]) ?? [],
    pagesScanned: (row.pages_scanned as { url: string; title: string }[]) ?? [],
    tracking: (row.tracking as TrackerHit[]) ?? [],
    error: row.error,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

export const startComplianceAudit = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => StartInput.parse(data))
  .handler(async ({ data }) => {
    const websiteUrl = normalizeWebsiteUrl(data.websiteUrl);
    if (!websiteUrl) {
      return { ok: false as const, error: "Enter your clinic's public website address, like vitalisdrip.com." };
    }
    const db = await admin();
    const email = data.email.toLowerCase();

    // Same person, same site, within 10 minutes: reuse the report already running.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: recent } = await db
      .from("compliance_audits")
      .select("share_token")
      .eq("email", email)
      .eq("website_url", websiteUrl)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (recent?.share_token) return { ok: true as const, token: recent.share_token };

    const token = nanoid(32);
    const { error } = await db.from("compliance_audits").insert({
      share_token: token,
      clinic_name: data.clinicName,
      contact_name: data.contactName,
      email,
      phone: data.phone || null,
      website_url: websiteUrl,
      business_type: data.businessType,
    });
    if (error) {
      console.error("[audit] insert failed:", error);
      return { ok: false as const, error: "We couldn't start your audit. Please try again." };
    }
    return { ok: true as const, token };
  });

export const getComplianceAudit = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => TokenInput.parse(data))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: row, error } = await db
      .from("compliance_audits")
      .select(PUBLIC_COLUMNS)
      .eq("share_token", data.token)
      .maybeSingle();
    if (error) {
      console.error("[audit] read failed:", error);
      throw new Error("We couldn't load this report right now.");
    }
    return row ? toReport(row as Row) : null;
  });

/** Claims a queued/failed/stalled audit and runs it to completion. Safe to call repeatedly. */
export const runComplianceAudit = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => TokenInput.parse(data))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: current } = await db
      .from("compliance_audits")
      .select("id, status, updated_at, attempts, clinic_name, business_type, website_url")
      .eq("share_token", data.token)
      .maybeSingle();
    if (!current) return { started: false };

    const stalled =
      (current.status === "scanning" || current.status === "reviewing") &&
      Date.now() - new Date(current.updated_at).getTime() > STALE_MS;
    const claimable = current.status === "queued" || current.status === "failed" || stalled;
    if (!claimable || current.attempts >= MAX_ATTEMPTS) return { started: false };

    // Optimistic claim: only one caller wins the row for this attempt.
    const { data: claimed } = await db
      .from("compliance_audits")
      .update({
        status: "scanning",
        stage: "Loading your website",
        error: null,
        attempts: current.attempts + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", current.id)
      .eq("attempts", current.attempts)
      .select("id")
      .maybeSingle();
    if (!claimed) return { started: false };

    const setStage = (patch: Database["public"]["Tables"]["compliance_audits"]["Update"]) =>
      db
        .from("compliance_audits")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", current.id);

    const { AuditUserError, aiReview, assembleReport, scanWebsite } = await import(
      "./compliance-audit.server"
    );

    try {
      const scan = await scanWebsite(current.website_url);
      await setStage({
        status: "reviewing",
        stage: `Reviewing ${scan.pages.length} page${scan.pages.length === 1 ? "" : "s"} against Meta, Google and FDA/FTC rules`,
        pages_scanned: scan.pages.map((p) => ({ url: p.url, title: p.title })) as NonNullable<Json>,
        tracking: scan.trackers as unknown as NonNullable<Json>,
      });

      const review = await aiReview({
        clinicName: current.clinic_name,
        businessType: current.business_type,
        pages: scan.pages,
        trackers: scan.trackers,
      });
      const report = assembleReport({ pages: scan.pages, automated: scan.automated, review });

      await setStage({
        status: "complete",
        stage: "Report ready",
        score: report.score,
        summary: report.summary,
        findings: report.findings as unknown as NonNullable<Json>,
        strengths: report.strengths as unknown as NonNullable<Json>,
        next_steps: report.next_steps as unknown as NonNullable<Json>,
        completed_at: new Date().toISOString(),
      });
      return { started: true };
    } catch (error) {
      console.error("[audit] run failed:", error);
      const message =
        error instanceof AuditUserError
          ? error.message
          : "Something went wrong while auditing this site. Press Retry to run it again.";
      await setStage({ status: "failed", stage: "Stopped", error: message });
      return { started: true };
    }
  });
