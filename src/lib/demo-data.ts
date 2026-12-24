// ============================================================================
// Shared demo data (same for every business type).
// Per-business-type sample data lives in src/lib/verticals/*.
// ============================================================================

// ---------------------------------------------------------------- INTEGRATIONS
export const integrationSummary = [
  { label: "Connected", value: "9", note: "Live data sources", tone: "good" as const },
  { label: "Action needed", value: "2", note: "Reauthorize or finish setup", tone: "warn" as const },
  { label: "Available", value: "18", note: "Ready to connect", tone: "plain" as const },
  { label: "Last full sync", value: "6 min ago", note: "Bookings, arrivals, payments", tone: "plain" as const },
];

import type { Integration } from "@/lib/verticals/types";

export const integrationCategories: {
  category: string;
  why: string;
  items: Integration[];
}[] = [
  {
    category: "Booking & EMR",
    why: "Supplies booked drips, arrivals and no-shows — the source of show rate",
    items: [
      { name: "Vagaro", status: "Connected", detail: "Appointments, arrivals, no-shows and drip type sync every 5 minutes.", synced: "6 min ago" },
      { name: "Boulevard", status: "Not connected", detail: "Two-way booking sync with chair and nurse resource mapping." },
      { name: "Jane App", status: "Not connected", detail: "Appointment and charting sync for clinical IV practices." },
      { name: "IntakeQ / Practice Better", status: "Not connected", detail: "Intake forms and hydration screening completion tracking." },
      { name: "Acuity Scheduling", status: "Connected", detail: "Mobile IV dispatch calendar with travel-time blocks.", synced: "11 min ago" },
    ],
  },
  {
    category: "Ad Platforms",
    why: "Supplies spend, impressions, clicks and creative-level performance",
    items: [
      { name: "Google Ads", status: "Connected", detail: "Search, Performance Max and LSA spend with conversion import back to Google.", synced: "9 min ago" },
      { name: "Meta Ads (Facebook & Instagram)", status: "Connected", detail: "Ad set and creative-angle spend, plus PHI-scrubbed conversion events.", synced: "9 min ago" },
      { name: "Microsoft / Bing Ads", status: "Action needed", detail: "Spend import paused — the access token expired 3 days ago.", issue: "Reauthorize to resume Bing spend and CPL reporting." },
      { name: "TikTok Ads", status: "Not connected", detail: "Spark ad spend and creative performance for recovery angles." },
    ],
  },
  {
    category: "Local & Reviews",
    why: "Supplies map pack rank, profile actions and review velocity",
    items: [
      { name: "Google Business Profile", status: "Connected", detail: "Views, calls, direction requests, photo views and review sync.", synced: "22 min ago" },
      { name: "Yelp Business", status: "Connected", detail: "Review volume, rating and ad spend if running Yelp ads.", synced: "1 hr ago" },
      { name: "Local rank grid scanner", status: "Connected", detail: "Weekly 5x5 grid scan for your IV keyword set.", synced: "2 days ago" },
      { name: "Birdeye / Podium", status: "Not connected", detail: "Import review requests and replies from an existing reputation tool." },
    ],
  },
  {
    category: "Calls & Messaging",
    why: "Supplies speed-to-lead, after-hours capture and missed-call recovery",
    items: [
      { name: "CallRail", status: "Connected", detail: "Dynamic number pools per channel, recordings and keyword-level call attribution.", synced: "4 min ago" },
      { name: "Twilio SMS", status: "Connected", detail: "Booking confirmations, deposit links and recall reminders.", synced: "3 min ago" },
      { name: "Instagram & Facebook DMs", status: "Action needed", detail: "Page permission missing for DM read access — after-hours DMs are not being captured.", issue: "Grant messaging permission on the Vitalis page to close the 11pm leak." },
      { name: "Website chat widget", status: "Connected", detail: "Chat transcripts with AI drafting and intent scoring.", synced: "8 min ago" },
    ],
  },
  {
    category: "Payments, Memberships & Packages",
    why: "Supplies revenue, deposits, membership MRR and banked prepaid units",
    items: [
      { name: "Stripe", status: "Connected", detail: "Deposits, drip payments, membership billing and prepaid package balances.", synced: "2 min ago" },
      { name: "Square", status: "Not connected", detail: "In-lounge card payments and tip reporting." },
      { name: "Cherry / patient financing", status: "Not connected", detail: "Pre-approval offers for NAD+ series and larger packages." },
      { name: "QuickBooks", status: "Not connected", detail: "Push attributed revenue and CAC into your books monthly." },
    ],
  },
  {
    category: "Analytics & Automation",
    why: "Supplies web behavior, landing page conversion and outbound workflows",
    items: [
      { name: "Google Analytics 4", status: "Connected", detail: "Landing page conversion, organic sessions and channel grouping.", synced: "15 min ago" },
      { name: "Google Search Console", status: "Not connected", detail: "Organic keyword impressions and local SEO click data." },
      { name: "Klaviyo / Mailchimp", status: "Not connected", detail: "Win-back and recall email sequences with booking attribution." },
      { name: "Zapier / webhooks", status: "Not connected", detail: "Send booked-drip and membership events anywhere you need them." },
    ],
  },
];
