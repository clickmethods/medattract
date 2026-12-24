import type { BusinessType } from "@/lib/business-types";

// ============================================================================
// A vertical profile is the complete sample-data + vocabulary set the demo
// renders for one business type. Every demo page reads from the active profile,
// so switching the business type in Settings swaps every number and label.
// All values are fictional sample data. Reporting period is May 1–31, 2026.
// ============================================================================

export type VerticalId = "medspa" | "glp1" | "derm" | "hormone" | "iv" | "pt" | "dpc";

export type Field = { label: string; value: string };
export type TeamMember = { name: string; role: string; note: string; tone: "ok" | "warn" };

export type LabelValue = { label: string; value: string };
export type LabelValueNote = { label: string; value: string; note: string };

/** Exactly 7 items, in this fixed order, matching TrendRow keys:
 * spend, cac, booked, attended, revenue, memberships (recurring enrollments), ltvCac */
export type SnapshotMetric = {
  label: string;
  value: string;
  sub: string;
  tone: "plain" | "good";
};

/** Weekly rows (6 rows: Apr 20, Apr 27, May 4, May 11, May 18, May 25). */
export type TrendRow = {
  period: string;
  spend: number;
  cac: number;
  booked: number;
  attended: number;
  revenue: number;
  memberships: number;
  ltvCac: number;
};

export type Kpi = {
  label: string;
  value: string;
  sub: string;
  badge: string;
  badgeTone: "laser" | "primary";
  note: string;
  /** 0–100, optional progress bar */
  progress?: number;
};

export type FunnelStage = {
  stage: string;
  value: number;
  detail: string;
  /** width of the bar, 0–100 (first stage = 100) */
  pct: number;
  /** e.g. "-22.0%"; null for the first stage */
  dropoff: string | null;
};

export type Campaign = {
  channel: string;
  spend: string;
  leads: number;
  booked: number;
  attended: number;
  showRate: string;
  cpl: string;
  /** cost per booked appointment */
  cpba: string;
  costPerShow: string;
  revenue: string;
  roas: string;
  /** "+18%" or "-6%" */
  trend: string;
};

export type CreativeAngle = {
  angle: string;
  impressions: string;
  clicks: number;
  ctr: string;
  clickToLead: string;
  lpConv: string;
  booked: number;
  costPerShow: string;
  tone: "good" | "ok" | "bad";
};

export type LandingPage = { page: string; sessions: number; conv: string; booked: number };
export type ChangeLogEntry = { date: string; title: string; detail: string; result: string };

export type InboxThread = {
  /** Globally unique across verticals, e.g. "glp1-t1". (IV keeps "t1".."t6") */
  id: string;
  name: string;
  channel: "Instagram DM" | "Web Form" | "Missed Call" | "Website Chat" | "Booking Widget" | "Phone Call";
  time: string;
  intent: "High Intent" | "Medium Intent" | "Booked" | "Price Shopper";
  tag: string;
  sla: string;
  afterHours: boolean;
  /** The inbound message from the prospect */
  preview: string;
  /** A compliant draft reply: no diagnosis, candidacy, dosing or outcome promises; menu prices only */
  reply: string;
  deposit: string | null;
};

export type Utilization = {
  overall: number;
  weekday: number;
  weekend: number;
  /** count of the capacity unit (chairs, rooms, tables, provider schedules) */
  capacityCount: number;
  staffCount: number;
  slotsAvailable: number;
  slotsFilled: number;
  /** e.g. "88% of scheduled nurse hours billable" */
  staffHours: string;
  heatmap: {
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    /** exactly 6 time blocks */
    blocks: [string, string, string, string, string, string];
    /** 7 rows (Mon..Sun) × 6 values, % filled 0–100 */
    values: number[][];
  };
};

export type SeasonalityPoint = { month: string; index: number; note: string };

export type Integration = {
  name: string;
  status: "Connected" | "Action needed" | "Not connected";
  detail: string;
  synced?: string;
  issue?: string;
};

export type VerticalProfile = {
  id: VerticalId;
  businessType: BusinessType;
  /** Header on the Executive Snapshot, e.g. "Hydration OS" */
  osName: string;
  /** Pill on the Executive Snapshot, e.g. "Live Drip Pipeline" */
  pipelineBadge: string;
  /** Sidebar note, e.g. "All data is sample data for X, a fictional ..." */
  demoBlurb: string;

  terms: {
    /** Title case plural, e.g. "Booked Drips" / "Booked Consults" */
    booked: string;
    /** lower case singular, e.g. "booked drip" */
    bookedSingular: string;
    /** Title case plural, e.g. "Attended Infusions" / "Completed Consults" */
    attended: string;
    /** lower case singular, e.g. "attended infusion" */
    attendedSingular: string;
    /** Title case, e.g. "Membership" / "Program" / "Care Plan" */
    recurring: string;
    /** Title case singular capacity unit, e.g. "Chair" / "Treatment Room" / "Provider" */
    capacity: string;
    /** lower case plural, e.g. "chairs" */
    capacityPlural: string;
    /** Title case singular staff role, e.g. "Nurse" / "Injector" / "Provider" */
    staff: string;
    /** lower case plural, e.g. "nurses" */
    staffPlural: string;
    /** e.g. "Drip Menu & Pricing" */
    menuTitle: string;
    /** placeholder for a new menu row, e.g. "New drip" */
    newMenuItem: string;
    /** sidebar label for the inbox page, e.g. "Drip Inbox · AI text-back" */
    inboxNav: string;
  };

  clinic: { name: string; location: string };

  settingsDefaults: {
    /** 7 rows; first row must be { label: "Clinic name", value: clinic.name } */
    clinic: Field[];
    /** 6–8 menu rows with prices */
    menu: Field[];
    /** 5–6 team rows */
    team: TeamMember[];
    /** 6 alert threshold rows */
    thresholds: Field[];
  };

  snapshot: {
    execSnapshot: SnapshotMetric[];
    trend: TrendRow[];
    /** 6 KPI cards; first = cost per attended visit (unit of account), second = recurring conversion */
    kpis: Kpi[];
    /** e.g. "Lead → Booked Drip → Attended Infusion → Member" */
    funnelTitle: string;
    /** 5 stages */
    funnel: FunnelStage[];
    /** 6 rates */
    funnelRates: LabelValue[];
    pipelineSummary: {
      spend: string;
      revenue: string;
      roas: string;
      avgTicket: string;
      revenuePerNewPatient: string;
    };
    /** e.g. "Chair-Realized ROAS" */
    roasLabel: string;
    roasNote: string;
    efficiencyIntro: string;
    /** 6 metrics */
    efficiencyMetrics: LabelValueNote[];
    /** 5 rows */
    cacBreakdown: LabelValue[];
  };

  channels: {
    intro: string;
    creativeIntro: string;
    /** 6–7 channels */
    campaigns: Campaign[];
    /** 5 angles */
    creativeAngles: CreativeAngle[];
    /** 5 pages */
    landingPages: LandingPage[];
    /** 5 entries, newest first, dates in May */
    changeLog: ChangeLogEntry[];
  };

  inbox: {
    /** 6 threads */
    threads: InboxThread[];
    /** 5 [label, value] concierge metrics */
    metrics: [string, string][];
    concierge: {
      /** e.g. "$25" */
      depositAmount: string;
      /** Approved menu facts + demo slots the AI concierge may quote. One paragraph. */
      approvedFacts: string;
      /** Short description used in the AI system prompt, e.g. "a fictional Scottsdale IV therapy clinic" */
      practiceDescription: string;
    };
  };

  utilization: {
    /** Sidebar + page title, e.g. "Chair Utilization" */
    navLabel: string;
    pageTitle: string;
    intro: string;
    data: Utilization;
    weekdayLabel: string;
    weekendLabel: string;
    gapNote: string;
    /** e.g. "88%" */
    staffUtilization: string;
    staffNote: string;
    heatmapIntro: string;
    heatmapNote: string;
    seasonalityIntro: string;
    /** 12 months Jan..Dec, May = 100 */
    seasonality: SeasonalityPoint[];
  };

  retention: {
    pageTitle: string;
    intro: string;
    membership: {
      activeLabel: string;
      active: number;
      mrrLabel: string;
      mrr: string;
      churn: string;
      enrolledThisMonth: number;
      conversionRate: string;
      costPerEnrollment: string;
      note: string;
    };
    oneAndDoneLabel: string;
    oneAndDone: string;
    oneAndDoneNote: string;
    /** 6 rows */
    patientMetrics: LabelValue[];
    /** 4 segments, pct sums to 100 */
    ltv: { segment: string; ltv: string; share: string; pct: number }[];
    ltvNote: string;
    ltvCac: string;
    rebookIntro: string;
    /** 5 rows */
    rebookLoop: { label: string; pct: number; value: string }[];
    /** 4 segments */
    winback: { segment: string; size: number; action: string; recovered: number }[];
  };

  local: {
    keywordsIntro: string;
    gridIntro: string;
    /** 7 keywords */
    mapPackKeywords: { keyword: string; rank: number; volume: number; change: string }[];
    /** 25 ranks (5×5) */
    localGrid: number[];
    /** 6 metrics */
    gbpMetrics: { label: string; value: string; delta: string }[];
    /** 3 sources */
    reviews: { source: string; rating: number; count: number; delta: string }[];
    reviewNote: string;
    referralIntro: string;
    /** 5 sources */
    referralSources: { source: string; bookings: number; cost: string; note: string }[];
    /** 6 rows */
    socialMetrics: LabelValue[];
  };

  reports: {
    intro: string;
    /** 6 source→"Lead" rows, then 3 stage rows */
    sankeyFlows: { from: string; to: string; value: number }[];
    flowNote: string;
    revenueNote: string;
    seasonalityNote: string;
    /** 10 rows: Jan '25..May (2025), Jan '26..May '26; values in $k */
    revenueByMonth: { month: string; value: number }[];
    /** 6–7 rows, revenue in dollars, pct sums ≈ 100 */
    revenueByChannel: { channel: string; revenue: number; pct: number }[];
  };

  compliance: {
    intro: string;
    /** 5 metrics */
    opsHealth: { label: string; value: string; note: string; tone: "good" | "warn" | "plain" }[];
    /** 7 controls */
    complianceItems: { title: string; status: string; detail: string; tone: "ok" | "warn" }[];
    /** 5 events */
    auditTrail: { time: string; event: string; actor: string; note: string }[];
    oversightTitle: string;
    oversightIntro: string;
    oversightRetainer: string;
    oversightPerPatientLabel: string;
    oversightPerPatient: string;
    rule: string;
  };

  integrations: {
    /** "why" line for the Booking & EMR category */
    bookingWhy: string;
    /** 5 booking / EMR / scheduling integrations relevant to this vertical */
    booking: Integration[];
    /** Note for the Instagram DM permission issue, mentions the clinic's page */
    dmIssue: string;
    /** Closing card on the Integrations tab */
    arrivalNote: string;
  };
};
