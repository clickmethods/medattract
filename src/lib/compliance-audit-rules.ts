// Pure, browser-safe rules for the website compliance audit.
// Shared by the server pipeline and the report UI; covered by tests.

export const severities = ["critical", "high", "medium", "low"] as const;
export type Severity = (typeof severities)[number];

export const categories = [
  "HIPAA & tracking",
  "FDA/FTC claims",
  "Meta ad policy",
  "Google Ads policy",
  "Website trust",
] as const;
export type Category = (typeof categories)[number];

export type AuditFinding = {
  severity: Severity;
  category: Category;
  title: string;
  page_url: string;
  evidence: string;
  why_it_matters: string;
  fix: string;
  source: "automated" | "ai";
};

export type TrackerKind = "ad pixel" | "analytics" | "session replay";
export type TrackerHit = { name: string; kind: TrackerKind; pages: string[] };

export type AuditStatus = "queued" | "scanning" | "reviewing" | "complete" | "failed";

export const SEVERITY_PENALTY: Record<Severity, number> = {
  critical: 20,
  high: 8,
  medium: 4,
  low: 1,
};

/** 100 minus a fixed penalty per finding, floored at 0. */
export function scoreFindings(findings: Pick<AuditFinding, "severity">[]): number {
  const penalty = findings.reduce((sum, f) => sum + SEVERITY_PENALTY[f.severity], 0);
  return Math.max(0, 100 - penalty);
}

export function riskBand(score: number): {
  label: string;
  tone: "good" | "watch" | "warn" | "critical";
} {
  if (score >= 85) return { label: "Low risk", tone: "good" };
  if (score >= 65) return { label: "Moderate risk", tone: "watch" };
  if (score >= 40) return { label: "High risk", tone: "warn" };
  return { label: "Critical risk", tone: "critical" };
}

export function sortFindings<T extends Pick<AuditFinding, "severity">>(findings: T[]): T[] {
  return [...findings].sort(
    (a, b) => severities.indexOf(a.severity) - severities.indexOf(b.severity),
  );
}

// ---------- URL safety ----------

const PRIVATE_V4 = [
  /^10\./,
  /^127\./,
  /^0\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

export function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host.includes(".")) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (/\.(local|internal|lan|home|corp|test|invalid)$/.test(host)) return true;
  if (host.includes(":")) return true; // IPv6 literal
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return true; // any raw IPv4 — clinics use domains
  return PRIVATE_V4.some((re) => re.test(host));
}

/** Returns a normalized public http(s) URL or null when it can't be audited. */
export function normalizeWebsiteUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw || raw.length > 500) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;
  if (isBlockedHost(url.hostname)) return null;
  url.hash = "";
  return url.toString();
}

// ---------- HTML parsing (regex-based; runs without a DOM) ----------

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
  "&ndash;": "–",
  "&mdash;": "—",
  "&reg;": "®",
  "&trade;": "™",
  "&copy;": "©",
};

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&[a-z]+;|&#39;/gi, (m) => ENTITIES[m.toLowerCase()] ?? m);
}

export function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match?.[1] ? decodeEntities(match[1]).replace(/\s+/g, " ").trim() : "";
}

export function extractText(html: string): string {
  const metaDescription =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1] ?? "";
  const body = html
    .replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<img[^>]*alt=["']([^"']+)["'][^>]*>/gi, " [image: $1] ")
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/section|\/tr)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const text = decodeEntities(`${metaDescription}\n${body}`)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  return text;
}

const SKIP_EXT = /\.(jpg|jpeg|png|gif|webp|svg|pdf|zip|mp4|mov|css|js|ico|xml|json)(\?|$)/i;

export function extractInternalLinks(html: string, baseUrl: string): string[] {
  const base = new URL(baseUrl);
  const host = base.hostname.replace(/^www\./, "");
  const seen = new Set<string>();
  for (const match of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    const href = match[1]?.trim();
    if (!href || /^(mailto|tel|javascript|sms|data):/i.test(href)) continue;
    let url: URL;
    try {
      url = new URL(decodeEntities(href), base);
    } catch {
      continue;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") continue;
    if (url.hostname.replace(/^www\./, "") !== host) continue;
    if (SKIP_EXT.test(url.pathname)) continue;
    url.hash = "";
    url.search = "";
    const normalized = url.toString().replace(/\/$/, "");
    if (normalized !== base.toString().replace(/\/$/, "")) seen.add(normalized);
  }
  return [...seen];
}

const PAGE_PRIORITY: [RegExp, number][] = [
  [/book|schedule|appointment|consult|intake|contact/, 9],
  [/weight|glp|semaglutide|tirzepatide|ozempic|wegovy|mounjaro/, 9],
  [/before|after|result|gallery|transformation/, 8],
  [/service|treatment|menu|drip|iv-|infusion|botox|filler|injectable|hormone|trt|peptide|laser/, 7],
  [/pric|special|offer|promo|deal|membership|club/, 7],
  [/faq|about|review|testimonial/, 4],
  [/privacy|hipaa|notice/, 3],
];

export function pickPagesToScan(links: string[], max = 5): string[] {
  const scored = links
    .map((link) => {
      const path = new URL(link).pathname.toLowerCase();
      const score = PAGE_PRIORITY.reduce((best, [re, s]) => (re.test(path) ? Math.max(best, s) : best), 0);
      const depthPenalty = path.split("/").filter(Boolean).length > 2 ? 2 : 0;
      return { link, score: score - depthPenalty };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, max).map((x) => x.link);
}

export function hasPrivacyPolicyLink(html: string): boolean {
  return /href\s*=\s*["'][^"']*(privacy|hipaa|notice-of-privacy)[^"']*["']|>\s*privacy\s*(policy|notice)?\s*</i.test(
    html,
  );
}

const TRACKERS: { name: string; kind: TrackerKind; pattern: RegExp }[] = [
  { name: "Meta Pixel", kind: "ad pixel", pattern: /connect\.facebook\.net\/[^"']*fbevents|fbq\(\s*['"]init/i },
  { name: "TikTok Pixel", kind: "ad pixel", pattern: /analytics\.tiktok\.com|ttq\.load\(/i },
  { name: "Google Ads tag", kind: "ad pixel", pattern: /AW-\d{6,}|googleadservices\.com\/pagead\/conversion/i },
  { name: "Microsoft (Bing) UET", kind: "ad pixel", pattern: /bat\.bing\.com/i },
  { name: "LinkedIn Insight", kind: "ad pixel", pattern: /snap\.licdn\.com/i },
  { name: "Snapchat Pixel", kind: "ad pixel", pattern: /sc-static\.net\/scevent/i },
  { name: "Google Analytics / gtag", kind: "analytics", pattern: /googletagmanager\.com\/gtag\/js|G-[A-Z0-9]{6,}/ },
  { name: "Google Tag Manager", kind: "analytics", pattern: /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/ },
  { name: "Hotjar", kind: "session replay", pattern: /static\.hotjar\.com|hotjar\.com\/c\/hotjar/i },
  { name: "Microsoft Clarity", kind: "session replay", pattern: /clarity\.ms\/tag/i },
  { name: "FullStory", kind: "session replay", pattern: /fullstory\.com\/s\/fs\.js|edge\.fullstory\.com/i },
  { name: "LogRocket", kind: "session replay", pattern: /cdn\.logrocket\.(io|com)|cdn\.lr-ingest/i },
];

export function detectTrackers(pages: { url: string; html: string }[]): TrackerHit[] {
  const hits = new Map<string, TrackerHit>();
  for (const page of pages) {
    for (const tracker of TRACKERS) {
      if (!tracker.pattern.test(page.html)) continue;
      const hit = hits.get(tracker.name) ?? { name: tracker.name, kind: tracker.kind, pages: [] };
      hit.pages.push(page.url);
      hits.set(tracker.name, hit);
    }
  }
  return [...hits.values()];
}

const SENSITIVE_PATH = /book|schedule|appointment|consult|intake|weight|glp|semaglutide|tirzepatide|hormone|trt|peptide|contact/i;

/** Findings that come from hard evidence (headers, tags), not the AI reviewer. */
export function automatedFindings(input: {
  homeUrl: string;
  finalUrl: string;
  homeHtml: string;
  trackers: TrackerHit[];
}): AuditFinding[] {
  const findings: AuditFinding[] = [];

  if (!input.finalUrl.startsWith("https://")) {
    findings.push({
      severity: "high",
      category: "Website trust",
      title: "Site loads without HTTPS",
      page_url: input.finalUrl,
      evidence: input.finalUrl,
      why_it_matters:
        "Any form on an unencrypted page sends patient details in plain text, and both Google and Meta penalize non-secure landing pages.",
      fix: "Install a TLS certificate and force every page to redirect to https://.",
      source: "automated",
    });
  }

  for (const tracker of input.trackers) {
    if (tracker.kind === "session replay") {
      findings.push({
        severity: "high",
        category: "HIPAA & tracking",
        title: `${tracker.name} session recording is running`,
        page_url: tracker.pages[0] ?? input.homeUrl,
        evidence: `${tracker.name} script found on ${tracker.pages.length} scanned page(s).`,
        why_it_matters:
          "Session replay tools can capture what visitors type into booking and intake forms — health details your vendor is not covered to receive.",
        fix: "Remove session replay from booking, intake and treatment pages, or use a vendor that signs a BAA and masks all form fields.",
        source: "automated",
      });
    }
    if (tracker.kind === "ad pixel") {
      const sensitive = tracker.pages.filter((p) => SENSITIVE_PATH.test(new URL(p).pathname));
      findings.push({
        severity: sensitive.length ? "critical" : "medium",
        category: "HIPAA & tracking",
        title: sensitive.length
          ? `${tracker.name} fires on booking or treatment pages`
          : `${tracker.name} installed without a PHI filter`,
        page_url: sensitive[0] ?? tracker.pages[0] ?? input.homeUrl,
        evidence: `${tracker.name} found on: ${(sensitive.length ? sensitive : tracker.pages).slice(0, 3).join(", ")}`,
        why_it_matters: sensitive.length
          ? "HHS guidance treats ad pixels on pages tied to a specific treatment or appointment as a potential disclosure of health information to the ad platform."
          : "Ad pixels can pass page URLs and form events to the ad platform. Without a filter, a single new treatment page can start leaking health context.",
        fix: "Move conversion tracking to a server-side setup that strips treatment names, URLs and identifiers before anything reaches the ad platform.",
        source: "automated",
      });
    }
  }

  if (!hasPrivacyPolicyLink(input.homeHtml)) {
    findings.push({
      severity: "medium",
      category: "Website trust",
      title: "No privacy policy link on the homepage",
      page_url: input.homeUrl,
      evidence: "",
      why_it_matters:
        "Google Ads and Meta both require a visible privacy policy on landing pages that collect information, and patients look for it before booking.",
      fix: "Add a footer link to a privacy policy (and a Notice of Privacy Practices if you are a covered entity).",
      source: "automated",
    });
  }

  return findings;
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[“”"'‘’`]/g, "")
    .replace(/[–—-]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when an AI-quoted snippet actually appears in the scanned text. */
export function evidenceAppearsIn(evidence: string, corpus: string): boolean {
  const needle = normalizeForMatch(evidence);
  if (!needle) return true; // "missing element" findings carry no quote
  const haystack = normalizeForMatch(corpus);
  if (haystack.includes(needle)) return true;
  const head = needle.slice(0, 40);
  return head.length >= 12 && haystack.includes(head);
}
