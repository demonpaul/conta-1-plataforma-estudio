/** Arrodoneix a cèntims evitant errors de coma flotant (1.005 → 1.01). */
export function round2(x: number): number {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/** Dos imports són iguals si difereixen menys de mig cèntim. */
export function sameAmount(a: number, b: number): boolean {
  return Math.abs(round2(a) - round2(b)) < 0.005;
}

/** Format català/espanyol: 1.234,56 (sense decimals si és enter); negatius amb el signe menys tipogràfic. */
export function formatAmount(x: number): string {
  const n = round2(x);
  const neg = n < 0;
  const [int = "0", dec = "00"] = Math.abs(n).toFixed(2).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "\u2212" : "") + grouped + (dec === "00" ? "" : "," + dec);
}

export const formatEuro = (x: number): string => `${formatAmount(x)} €`;
export const formatPercent = (ratio: number): string => `${formatAmount(ratio * 100)} %`;
