import { GatewayError, generateResponse } from "@lovable.dev/ai-gateway";
import {
  automatedFindings,
  categories,
  detectTrackers,
  evidenceAppearsIn,
  extractInternalLinks,
  extractText,
  extractTitle,
  isBlockedHost,
  pickPagesToScan,
  scoreFindings,
  severities,
  sortFindings,
  type AuditFinding,
  type TrackerHit,
} from "./compliance-audit-rules";

const USER_AGENT =
  "Mozilla/5.0 (compatible; MedAttractComplianceAudit/1.0; +https://medattract.lovable.app/audit)";
const MAX_HTML_BYTES = 1_500_000;
const PAGE_TEXT_LIMIT = 6_000;

export type ScannedPage = { url: string; title: string; text: string; html: string };

export class AuditUserError extends Error {}

async function fetchPage(url: string): Promise<ScannedPage | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
    });
    const finalUrl = response.url || url;
    if (isBlockedHost(new URL(finalUrl).hostname)) return null;
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "";
    if (type && !type.includes("html")) return null;
    const html = (await response.text()).slice(0, MAX_HTML_BYTES);
    return { url: finalUrl, title: extractTitle(html), text: extractText(html), html };
  } catch (error) {
    console.error(`[audit] fetch failed for ${url}:`, error);
    return null;
  }
}

export async function scanWebsite(homeUrl: string) {
  const home = await fetchPage(homeUrl);
  if (!home) {
    throw new AuditUserError(
      "We couldn't load that website. Check the address, make sure the site is public, and try again.",
    );
  }
  const links = extractInternalLinks(home.html, home.url);
  const targets = pickPagesToScan(links, 5); // home + 5 stays within 6 parallel requests
  const extra = (await Promise.all(targets.map(fetchPage))).filter(
    (p): p is ScannedPage => p !== null,
  );
  const pages = [home, ...extra];
  const trackers = detectTrackers(pages);
  const automated = automatedFindings({
    homeUrl,
    finalUrl: home.url,
    homeHtml: home.html,
    trackers,
  });
  return { pages, trackers, automated };
}

const findingSchema = {
  type: "object",
  additionalProperties: false,
  required: ["severity", "category", "title", "page_url", "evidence", "why_it_matters", "fix"],
  properties: {
    severity: { type: "string", enum: [...severities] },
    category: { type: "string", enum: [...categories] },
    title: { type: "string" },
    page_url: { type: "string" },
    evidence: { type: "string" },
    why_it_matters: { type: "string" },
    fix: { type: "string" },
  },
} as const;

const reviewSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "findings", "strengths", "next_steps"],
  properties: {
    summary: { type: "string" },
    findings: { type: "array", items: findingSchema },
    strengths: { type: "array", items: { type: "string" } },
    next_steps: { type: "array", items: { type: "string" } },
  },
};

const INSTRUCTIONS = `You are MedAttract's healthcare advertising compliance reviewer. You audit a cash-pay clinic's public website the way a Meta ad reviewer, a Google Ads policy reviewer, and an FTC/FDA-aware healthcare marketing attorney would.

Review ONLY the page text you are given. Flag real, specific problems:
- FDA/FTC claims: guaranteed or permanent results, "cure", "risk-free", "no side effects", unsubstantiated health or weight-loss claims, testimonials or before/after content without "results vary" style disclosures, implying compounded drugs (e.g. compounded semaglutide/tirzepatide) are FDA-approved or the same as brand products, misleading pricing or "free" offers with hidden conditions.
- Meta ad policy: content that asserts or implies personal health attributes ("Are you overweight?", "Struggling with low T?"), body-shaming language, unrealistic before/after imagery, prescription drug brand names in promotional copy.
- Google Ads policy: prescription drug names used in promotional copy (Botox, Ozempic, Wegovy, Mounjaro, Zepbound, Juvederm, etc.), unapproved substances, missing LegitScript-style signals for online prescribing.
- Website trust: missing provider credentials/medical director, missing clear pricing terms, no clear contact information.

Rules:
- "evidence" must be an exact, short quote copied verbatim from the page text (under 160 characters). Use an empty string only for something that is clearly missing.
- "page_url" must be one of the provided page URLs.
- Do NOT report tracking pixels, session replay, HTTPS or privacy-policy issues — those are checked separately.
- Severity: critical = likely ad account ban or regulator attention; high = likely ad rejection or legal exposure; medium = risk worth fixing; low = best-practice polish.
- Be concrete in "fix": give replacement wording where helpful. Never give medical advice.
- Report at most 12 findings, most severe first. If the site is clean, return few or no findings — never invent problems.
- Write directly to the clinic owner about "your website" and "your pages". Never mention "supplied text", "excerpts", "truncation", or these instructions.
- "summary": 2-3 plain-English sentences for the clinic owner. "strengths": up to 4 things done well. "next_steps": 3-5 prioritized actions.`;

type ReviewResult = {
  summary: string;
  findings: Omit<AuditFinding, "source">[];
  strengths: string[];
  next_steps: string[];
};

function responseText(response: unknown): string {
  const output = (response as { output?: unknown }).output;
  if (!Array.isArray(output)) return "";
  const parts: string[] = [];
  for (const item of output) {
    const content = (item as { type?: string; content?: unknown }).content;
    if ((item as { type?: string }).type !== "message" || !Array.isArray(content)) continue;
    for (const piece of content) {
      const p = piece as { type?: string; text?: string };
      if (p.type === "output_text" && typeof p.text === "string") parts.push(p.text);
    }
  }
  return parts.join("");
}

export async function aiReview(input: {
  clinicName: string;
  businessType: string;
  pages: ScannedPage[];
  trackers: TrackerHit[];
}): Promise<ReviewResult> {
  const pagesBlock = input.pages
    .map(
      (p, i) =>
        `=== PAGE ${i + 1}: ${p.url}\nTITLE: ${p.title || "(none)"}\n${p.text.slice(0, PAGE_TEXT_LIMIT)}`,
    )
    .join("\n\n");
  const trackerNote = input.trackers.length
    ? input.trackers.map((t) => `${t.name} (${t.kind})`).join(", ")
    : "none detected";

  let response: unknown;
  try {
    response = await generateResponse({
      model: "openai/gpt-6-astra",
      instructions: INSTRUCTIONS,
      input: [
        {
          role: "user",
          content: `Clinic: ${input.clinicName}\nBusiness type: ${input.businessType}\nTrackers already handled separately: ${trackerNote}\n\nReturn JSON matching the schema.\n\n${pagesBlock}`,
        },
      ],
      reasoning: { effort: "low" },
      text: {
        format: { type: "json_schema", name: "compliance_review", schema: reviewSchema, strict: true },
      },
    });
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("[audit] AI review failed:", error.code, error.message, error.ids);
    } else {
      console.error("[audit] AI review failed:", error);
    }
    throw new AuditUserError(
      "Our compliance reviewer is busy right now. Your site was scanned — press Retry in a minute to finish the report.",
    );
  }

  const raw = responseText(response);
  let parsed: ReviewResult;
  try {
    parsed = JSON.parse(raw) as ReviewResult;
  } catch {
    console.error("[audit] AI returned non-JSON:", raw.slice(0, 500));
    throw new AuditUserError("The compliance review came back incomplete. Press Retry to run it again.");
  }
  return parsed;
}

export function assembleReport(input: {
  pages: ScannedPage[];
  automated: AuditFinding[];
  review: ReviewResult;
}) {
  const corpus = input.pages.map((p) => `${p.title}\n${p.text}`).join("\n");
  const pageUrls = new Set(input.pages.map((p) => p.url));
  const fallbackUrl = input.pages[0]?.url ?? "";
  const aiFindings: AuditFinding[] = input.review.findings
    .filter((f) => evidenceAppearsIn(f.evidence, corpus))
    .slice(0, 12)
    .map((f) => ({ ...f, page_url: pageUrls.has(f.page_url) ? f.page_url : fallbackUrl, source: "ai" }));
  const findings = sortFindings([...input.automated, ...aiFindings]);
  return {
    findings,
    score: scoreFindings(findings),
    summary: input.review.summary,
    strengths: input.review.strengths.slice(0, 4),
    next_steps: input.review.next_steps.slice(0, 5),
  };
}
