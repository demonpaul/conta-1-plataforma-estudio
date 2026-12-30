import type { Account, AccountClass, Rng } from "@/lib/engine";
import { shuffle } from "@/lib/engine";

export interface ClassificationItem {
  account: Account;
}

export interface ClassificationAnswer {
  code: string;
  chosen: AccountClass;
  correct: boolean;
}

/** Tria `size` comptes diferents a l'atzar (o tots, si `size` és més gran que el catàleg). */
export function buildRound(
  accounts: readonly Account[],
  size: number,
  rng: Rng,
): ClassificationItem[] {
  if (!Number.isInteger(size) || size < 1) throw new RangeError(`Mida de ronda invàlida: ${size}`);
  return shuffle(rng, accounts)
    .slice(0, size)
    .map((account) => ({ account }));
}

export function grade(account: Account, chosen: AccountClass): ClassificationAnswer {
  return { code: account.code, chosen, correct: account.cls === chosen };
}

/** Text de la classificació correcta, amb el matís dels comptes correctors. */
export function classLabel(account: Account, labels: Record<AccountClass, string>): string {
  const base = labels[account.cls];
  if (!account.contra) return base;
  return `${base} (en negatiu)`;
}

export interface RoundSummary {
  total: number;
  correct: number;
  /** Percentatge d'encert, arrodonit a l'enter. */
  percent: number;
  /** Encerts per classe, per veure on falla més. */
  byClass: Record<AccountClass, { total: number; correct: number }>;
}

export function summarize(
  answers: readonly ClassificationAnswer[],
  byCode: ReadonlyMap<string, Account>,
): RoundSummary {
  const byClass: RoundSummary["byClass"] = {
    A: { total: 0, correct: 0 },
    P: { total: 0, correct: 0 },
    PN: { total: 0, correct: 0 },
    I: { total: 0, correct: 0 },
    G: { total: 0, correct: 0 },
  };
  let correct = 0;
  for (const a of answers) {
    const acc = byCode.get(a.code);
    if (!acc) continue;
    byClass[acc.cls].total++;
    if (a.correct) {
      correct++;
      byClass[acc.cls].correct++;
    }
  }
  const total = answers.length;
  return { total, correct, percent: total ? Math.round((correct / total) * 100) : 0, byClass };
}
