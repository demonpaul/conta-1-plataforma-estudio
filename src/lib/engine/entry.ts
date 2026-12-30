import { type AccountNames, accountLabel } from "./accounts";
import { formatAmount, round2, sameAmount } from "./money";

/** Una línia d'assentament: import i codi de compte. */
export interface Line {
  amount: number;
  account: string;
  /** Nom a mida, quan l'enunciat ha de distingir dues partides del mateix compte. */
  name?: string;
}

/** Assentament: línies del Deure i de l'Haver. */
export interface Entry {
  debit: readonly Line[];
  credit: readonly Line[];
}

export const entry = (debit: Line[], credit: Line[]): Entry => ({ debit, credit });
export const line = (amount: number, account: string): Line => ({
  amount: round2(amount),
  account,
});

const total = (lines: readonly Line[]) => round2(lines.reduce((s, l) => s + l.amount, 0));

export function isBalanced(e: Entry): boolean {
  return e.debit.length > 0 && e.credit.length > 0 && sameAmount(total(e.debit), total(e.credit));
}

/** Tots els imports finits i positius. */
export function hasPositiveAmounts(e: Entry): boolean {
  return [...e.debit, ...e.credit].every((l) => Number.isFinite(l.amount) && l.amount > 0);
}

/** Clau canònica: dos assentaments iguals tenen la mateixa clau encara que l'ordre de les línies canviï. */
export function entryKey(e: Entry): string {
  const side = (ls: readonly Line[]) =>
    ls
      .map((l) => `${formatAmount(l.amount)}|${l.account}`)
      .sort()
      .join(";");
  return `${side(e.debit)}//${side(e.credit)}`;
}

/** Text en el format de l'examen: "1.000 Mercaderies (300) a Proveïdors (400) 1.000". */
export function entryText(catalog: AccountNames, e: Entry): string {
  const rows: string[] = [];
  const n = Math.max(e.debit.length, e.credit.length);
  for (let i = 0; i < n; i++) {
    const d = e.debit[i];
    const c = e.credit[i];
    const left = d ? `${formatAmount(d.amount)} ${accountLabel(catalog, d.account)}` : "";
    const right = c ? `a ${accountLabel(catalog, c.account)} ${formatAmount(c.amount)}` : "";
    rows.push([left, right].filter(Boolean).join("   "));
  }
  return rows.join("\n");
}
