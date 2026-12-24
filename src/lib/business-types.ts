// Prioritized business types MedAttract serves (order is intentional).
export const businessTypes = [
  "Medspas and aesthetics (single and multi-location)",
  "GLP-1 / medical weight loss",
  "Cosmetic dermatology and plastic surgery",
  "TRT / hormone / peptide clinics",
  "IV therapy and wellness memberships",
  "Cash-pay PT and chiropractic",
  "DPC / concierge medicine (education-first motion, slower cycle)",
] as const;

export type BusinessType = (typeof businessTypes)[number];
