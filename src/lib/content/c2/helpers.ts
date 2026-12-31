import {
  type Entry,
  type OptionValue,
  type QuestionKind,
  type Rng,
  type Template,
  entry,
  formatAmount,
  pick,
  round2,
  shuffle,
} from "@/lib/engine";
import { ACC } from "./accounts";

export type { Rng };
export { pick, shuffle, formatAmount as eur, round2 as r2 };

/** Compte: codi, o [codi, nom a mida] quan l'enunciat necessita distingir dues partides del mateix compte. */
export type AccountRef = string | readonly [code: string, name: string];
export type RawLine = readonly [amount: number, account: AccountRef];
/** Una opció falsa pot no existir per a unes xifres concretes: es descarta. */
export type Wrong = readonly [value: OptionValue | null | false, why: string];

/** Enter de `a` a `b` de `step` en `step`. */
export const R = (r: Rng, a: number, b: number, step = 1): number =>
  a + step * Math.floor(r() * (Math.floor((b - a) / step) + 1));

export const pc = (x: number): string => `${formatAmount(x * 100)} %`;
export const E = (x: number): string => `${formatAmount(x)} €`;

const nameOf = (code: string): string => (ACC as Record<string, string>)[code] ?? code;

/** "Bancos c/c, euros (572)". */
export const A = (c: AccountRef): string =>
  typeof c === "string" ? `${nameOf(c)} (${c})` : `${c[1]} (${c[0]})`;

const toLine = ([amount, account]: RawLine) =>
  typeof account === "string"
    ? { amount: round2(amount), account }
    : { amount: round2(amount), account: account[0], name: account[1] };

/** Uneix grups de línies (sovint, una part fixa i una altra que només hi és si hi ha pèrdua o benefici). */
export const lines = (...groups: ReadonlyArray<readonly RawLine[]>): RawLine[] => groups.flat();

/** Assentament: línies del Deure i de l'Haver. */
export const asi = (d: readonly RawLine[], h: readonly RawLine[]): Entry =>
  entry(d.map(toLine), h.map(toLine));

export interface Item {
  ctx?: string;
  q: string;
  ok: OptionValue;
  whyOk: string;
  wrong: readonly Wrong[];
  concept?: string;
  formula?: string;
  steps?: readonly string[];
}

export interface TheoryItem {
  ctx?: string;
  q: string;
  ok: string;
  why: string;
  w: ReadonlyArray<readonly [string, string]>;
  c: string;
}

/** Prefix de totes les plantilles de l'assignatura: separa el seu progrés del de les altres. */
export const PREFIX = "c2_";

export function createCollector() {
  const templates: Template[] = [];

  const T = (
    id: string,
    tema: number,
    kind: QuestionKind | "asiento" | "calculo",
    g: (r: Rng) => Item | null,
  ): void => {
    templates.push({
      id: PREFIX + id,
      tema,
      kind: kind === "asiento" ? "assentament" : kind === "calculo" ? "calcul" : kind,
      generate: (r) => {
        const x = g(r);
        if (!x) return null;
        return {
          context: x.ctx,
          prompt: x.q,
          correct: x.ok,
          correctWhy: x.whyOk,
          wrong: x.wrong.filter((w): w is readonly [OptionValue, string] => !!w[0]),
          concept: x.concept,
          formula: x.formula,
          steps: x.steps,
        };
      },
    });
  };

  /** Preguntes teòriques: cada entrada té la correcta i més de tres falses, i se'n trien tres. */
  const TH = (id: string, tema: number, items: readonly TheoryItem[]): void =>
    items.forEach((it, k) =>
      T(`${id}_${k}`, tema, "teoria", (r) => ({
        ctx: it.ctx,
        q: it.q,
        ok: it.ok,
        whyOk: it.why,
        wrong: shuffle(r, it.w).slice(0, 3),
        concept: it.c,
      })),
    );

  return { T, TH, templates };
}
