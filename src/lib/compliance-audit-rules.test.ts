import { describe, expect, it } from "vitest";
import {
  automatedFindings,
  detectTrackers,
  evidenceAppearsIn,
  normalizeWebsiteUrl,
  pickPagesToScan,
  riskBand,
  scoreFindings,
} from "./compliance-audit-rules";

describe("scoreFindings", () => {
  it("subtracts 20 / 8 / 4 / 1 per critical / high / medium / low finding", () => {
    expect(
      scoreFindings([
        { severity: "critical" },
        { severity: "high" },
        { severity: "medium" },
        { severity: "low" },
      ]),
    ).toBe(67);
  });
  it("never drops below 0", () => {
    expect(scoreFindings(Array.from({ length: 6 }, () => ({ severity: "critical" as const })))).toBe(0);
  });
  it("is 100 with no findings", () => {
    expect(scoreFindings([])).toBe(100);
  });
});

describe("riskBand", () => {
  it("uses 85 / 65 / 40 cut-offs", () => {
    expect(riskBand(85).label).toBe("Low risk");
    expect(riskBand(84).label).toBe("Moderate risk");
    expect(riskBand(65).label).toBe("Moderate risk");
    expect(riskBand(64).label).toBe("High risk");
    expect(riskBand(40).label).toBe("High risk");
    expect(riskBand(39).label).toBe("Critical risk");
  });
});

describe("normalizeWebsiteUrl", () => {
  it("adds https to a bare domain", () => {
    expect(normalizeWebsiteUrl("vitalisdrip.com")).toBe("https://vitalisdrip.com/");
  });
  it("refuses private and local addresses", () => {
    expect(normalizeWebsiteUrl("http://localhost:8080")).toBeNull();
    expect(normalizeWebsiteUrl("http://192.168.1.10")).toBeNull();
    expect(normalizeWebsiteUrl("http://169.254.169.254/latest")).toBeNull();
    expect(normalizeWebsiteUrl("intranet")).toBeNull();
    expect(normalizeWebsiteUrl("ftp://clinic.com")).toBeNull();
  });
});

describe("tracking findings", () => {
  const pixel = `<script src="https://connect.facebook.net/en_US/fbevents.js"></script>`;
  it("marks an ad pixel on a booking page as critical", () => {
    const trackers = detectTrackers([
      { url: "https://clinic.com/", html: pixel },
      { url: "https://clinic.com/book-now", html: pixel },
    ]);
    const findings = automatedFindings({
      homeUrl: "https://clinic.com/",
      finalUrl: "https://clinic.com/",
      homeHtml: `${pixel}<a href="/privacy-policy">Privacy</a>`,
      trackers,
    });
    expect(findings).toHaveLength(1);
    expect(findings[0]?.severity).toBe("critical");
  });
  it("marks session replay as high", () => {
    const trackers = detectTrackers([{ url: "https://clinic.com/", html: `<script src="https://static.hotjar.com/c/hotjar-1.js"></script>` }]);
    const findings = automatedFindings({ homeUrl: "https://clinic.com/", finalUrl: "https://clinic.com/", homeHtml: `<a href="/privacy">p</a>`, trackers });
    expect(findings.map((f) => f.severity)).toEqual(["high"]);
  });
  it("flags a missing privacy policy as medium", () => {
    const findings = automatedFindings({ homeUrl: "https://clinic.com/", finalUrl: "https://clinic.com/", homeHtml: "<p>Hello</p>", trackers: [] });
    expect(findings.map((f) => f.severity)).toEqual(["medium"]);
  });
});

describe("pickPagesToScan", () => {
  it("scans at most 5 pages and prefers booking/treatment pages over blog posts", () => {
    const base = "https://clinic.com";
    const picked = pickPagesToScan([
      `${base}/blog/2024/03/news`,
      `${base}/book`,
      `${base}/semaglutide`,
      `${base}/before-after`,
      `${base}/services`,
      `${base}/pricing`,
      `${base}/about`,
    ]);
    expect(picked).toHaveLength(5);
    expect(picked).not.toContain(`${base}/blog/2024/03/news`);
    expect(picked[0]).toBe(`${base}/book`);
  });
});

describe("evidenceAppearsIn", () => {
  it("drops quotes that are not on the page", () => {
    expect(evidenceAppearsIn("Guaranteed weight loss", "We offer guaranteed   weight loss programs")).toBe(true);
    expect(evidenceAppearsIn("Lose 30 lbs in 30 days", "We offer wellness programs")).toBe(false);
  });
});
