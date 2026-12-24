import type { Field, TeamMember, VerticalProfile } from "./types";

// Pure rule for changing the business type in the demo:
// sections the user never edited are swapped to the new type's sample data;
// anything the user typed themselves is kept.

export type SwitchableSettings = {
  businessType: string;
  clinic: Field[];
  menu: Field[];
  team: TeamMember[];
  thresholds: Field[];
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function applyBusinessType<T extends SwitchableSettings>(
  current: T,
  target: VerticalProfile,
  profiles: VerticalProfile[],
): T {
  const next: T = { ...current, businessType: target.businessType };

  // Clinic profile: row by row, keep values the user typed (not any type's sample value).
  const stockClinicValues = new Set(
    profiles.flatMap((profile) => profile.settingsDefaults.clinic.map((row) => `${row.label}::${row.value}`)),
  );
  next.clinic = target.settingsDefaults.clinic.map((row) => {
    const mine = current.clinic.find((item) => item.label === row.label);
    if (mine && !stockClinicValues.has(`${mine.label}::${mine.value}`)) return mine;
    return row;
  });

  // Menu, team and alert thresholds: swap only when still a stock sample set.
  for (const key of ["menu", "team", "thresholds"] as const) {
    const isStock = profiles.some((profile) => same(current[key], profile.settingsDefaults[key]));
    if (isStock) (next as SwitchableSettings)[key] = target.settingsDefaults[key] as never;
  }

  return next;
}
