import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { format, parseISO } from "date-fns";
import { defaultVertical, getVertical, verticalProfiles, type VerticalProfile } from "@/lib/verticals";
import { applyBusinessType } from "@/lib/verticals/switch";
import type { Field, TeamMember } from "@/lib/verticals/types";

export type { Field, TeamMember };

// ---------------------------------------------------------------------------
// Demo-wide editable settings + reporting period.
// Persisted to localStorage so the walkthrough remembers your edits.
// ---------------------------------------------------------------------------

export type DateRange = { preset: string; start: string; end: string };

export const rangePresets = [
  { id: "this-month", label: "This month", start: "2026-05-01", end: "2026-05-31" },
  { id: "last-30", label: "Last 30 days", start: "2026-04-26", end: "2026-05-25" },
  { id: "last-month", label: "Last month", start: "2026-04-01", end: "2026-04-30" },
  { id: "quarter", label: "Last 90 days", start: "2026-03-01", end: "2026-05-31" },
  { id: "ytd", label: "Year to date", start: "2026-01-01", end: "2026-05-31" },
] as const;

export type DemoSettings = {
  hipaaCertified: boolean;
  businessType: string;
  range: DateRange;
  clinic: Field[];
  menu: Field[];
  team: TeamMember[];
  thresholds: Field[];
  reports: Field[];
};

export const defaultSettings: DemoSettings = {
  hipaaCertified: true,
  businessType: defaultVertical.businessType,
  range: { preset: "this-month", start: "2026-05-01", end: "2026-05-31" },
  clinic: defaultVertical.settingsDefaults.clinic,
  menu: defaultVertical.settingsDefaults.menu,
  team: defaultVertical.settingsDefaults.team,
  thresholds: defaultVertical.settingsDefaults.thresholds,
  reports: [
    { label: "Monday morning snapshot", value: "Email · 7:00 AM" },
    { label: "Monthly owner report (PDF)", value: "1st of month" },
    { label: "Weekly change log digest", value: "Friday · 4:00 PM" },
    { label: "Real-time alerts", value: "SMS + push" },
  ],
};

const STORAGE_KEY = "medattract-demo-settings";

type Ctx = {
  settings: DemoSettings;
  vertical: VerticalProfile;
  update: (patch: Partial<DemoSettings>) => void;
  setBusinessType: (businessType: string) => void;
  reset: () => void;
};

const DemoSettingsContext = createContext<Ctx | null>(null);

function persist(next: DemoSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function DemoSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DemoSettings>(defaultSettings);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSettings({ ...defaultSettings, ...(JSON.parse(raw) as DemoSettings) });
    } catch {
      /* ignore */
    }
  }, []);

  const update = (patch: Partial<DemoSettings>) =>
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      persist(next);
      return next;
    });

  const setBusinessType = (businessType: string) =>
    setSettings((prev) => {
      const next = applyBusinessType(prev, getVertical(businessType), verticalProfiles);
      persist(next);
      return next;
    });

  const reset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setSettings(defaultSettings);
  };

  const vertical = getVertical(settings.businessType);

  return (
    <DemoSettingsContext.Provider value={{ settings, vertical, update, setBusinessType, reset }}>
      {children}
    </DemoSettingsContext.Provider>
  );
}

export function useDemoSettings() {
  const ctx = useContext(DemoSettingsContext);
  if (!ctx) throw new Error("useDemoSettings must be used inside DemoSettingsProvider");
  return ctx;
}

/** The sample data + vocabulary for the business type chosen in Settings. */
export function useVertical() {
  return useDemoSettings().vertical;
}

export function formatRange(range: DateRange) {
  try {
    const start = parseISO(range.start);
    const end = parseISO(range.end);
    const sameYear = start.getFullYear() === end.getFullYear();
    return `${format(start, "MMM d")} – ${format(end, sameYear ? "MMM d, yyyy" : "MMM d, yyyy")}`;
  } catch {
    return `${range.start} – ${range.end}`;
  }
}

export function rangeLabel(range: DateRange) {
  const preset = rangePresets.find((p) => p.id === range.preset);
  return preset ? preset.label : "Custom range";
}
