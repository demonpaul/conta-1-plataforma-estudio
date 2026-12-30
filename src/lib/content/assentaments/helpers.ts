import { type Entry, type Line, entry, line, randInt, round2, type Rng } from "@/lib/engine";
import { formatEuro } from "@/lib/engine";

export const IVA = 0.21;
export const iva = (base: number) => round2(base * IVA);
export const eur = formatEuro;

/** Import rodó: múltiple de `step` entre min i max. */
export const amount = (r: Rng, min: number, max: number, step = 100) =>
  randInt(r, Math.ceil(min / step), Math.floor(max / step)) * step;

export { entry, line };
export type { Entry, Line };

/** Intercanvia Deure i Haver: el distractor clàssic de "costat equivocat". */
export const inverted = (e: Entry): Entry => ({ debit: e.credit, credit: e.debit });

/** Canvia un compte per un altre a totes les línies on surt. */
export const swapAccount = (e: Entry, from: string, to: string): Entry => {
  const sw = (ls: readonly Line[]) =>
    ls.map((l) => (l.account === from ? { ...l, account: to } : l));
  return { debit: sw(e.debit), credit: sw(e.credit) };
};
