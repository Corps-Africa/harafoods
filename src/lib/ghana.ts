/** Ghana's 16 administrative regions (used for delivery zones and checkout). */
export const GHANA_REGIONS = [
  "Ahafo",
  "Ashanti",
  "Bono",
  "Bono East",
  "Central",
  "Eastern",
  "Greater Accra",
  "North East",
  "Northern",
  "Oti",
  "Savannah",
  "Upper East",
  "Upper West",
  "Volta",
  "Western",
  "Western North",
] as const;

export type GhanaRegion = (typeof GHANA_REGIONS)[number];

/** Normalise a Ghanaian phone number to international digits, e.g. 024 123 4567 → 233241234567. */
export function normaliseGhanaPhone(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "233" + digits.slice(1);
  return digits;
}
