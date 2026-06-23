/**
 * Number formatting helpers using fixed locale (en-US) so SSR and CSR
 * agree on the rendered string and we don't trip Next.js hydration errors.
 */

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

export function formatCount(n: number): string {
  return NUMBER_FORMAT.format(n);
}

/** Threshold band for the scenario counter chip. */
export type CountBand = "green" | "amber" | "orange" | "red";

export function bandFor(count: number): CountBand {
  if (count <= 1_000) return "green";
  if (count <= 50_000) return "amber";
  if (count <= 250_000) return "orange";
  return "red";
}
