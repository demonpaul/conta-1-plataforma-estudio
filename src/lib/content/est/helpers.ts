import {
  type Figure,
  type QuestionKind,
  type Rng,
  type Template,
  pick,
  round2,
  shuffle,
} from "@/lib/engine";

export type { Rng };
export { pick, shuffle, round2 as r2 };

/** Prefix de les plantilles d'Estadística I. */
export const PREFIX = "est_";

/** Enter de `a` a `b` de `step` en `step`. */
export const R = (r: Rng, a: number, b: number, step = 1): number =>
  a + step * Math.floor(r() * (Math.floor((b - a) / step + 1e-9) + 1));

/** Nombre amb coma decimal i com a màxim `d` decimals (sense zeros finals). */
export function n(x: number, d = 4): string {
  const v = Number((Math.abs(x) + 1e-12).toFixed(d));
  const [int = "0", dec] = v.toString().includes("e") ? [v.toFixed(d)] : v.toString().split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${x < 0 && v !== 0 ? "−" : ""}${grouped}${dec ? `,${dec}` : ""}`;
}

/** Percentatge a partir d'una proporció. */
export const pct = (x: number, d = 2): string => `${n(x * 100, d)} %`;

/** Funció de distribució de la N(0, 1) amb z a 2 decimals i resultat a 4, com a la taula de l'examen. */
export function phi(z: number): number {
  const x = Math.round(z * 100) / 100;
  // Sèrie de Φ: convergeix de pressa per a |x| < 5.
  let term = x;
  let sum = x;
  for (let k = 1; k < 100; k++) {
    term *= (x * x) / (2 * k + 1);
    sum += term;
  }
  const p = 0.5 + (sum * Math.exp((-x * x) / 2)) / Math.sqrt(2 * Math.PI);
  return Math.round(p * 1e4) / 1e4;
}

export function comb(a: number, b: number): number {
  let c = 1;
  for (let i = 1; i <= b; i++) c = (c * (a - b + i)) / i;
  return Math.round(c);
}

export const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Quantil d'una taula simple: primer valor amb N_i ≥ k·n. */
export function quantile(xs: readonly number[], freqs: readonly number[], k: number): number {
  const need = k * sum(freqs) - 1e-9;
  let acc = 0;
  for (let i = 0; i < xs.length; i++) {
    acc += freqs[i] ?? 0;
    if (acc >= need) return xs[i] as number;
  }
  return xs[xs.length - 1] as number;
}

export interface Item {
  ctx?: string;
  fig?: Figure;
  q: string;
  ok: string;
  why: string;
  wrong: ReadonlyArray<readonly [value: string, why: string]>;
  concept?: string;
  formula?: string;
  steps?: readonly string[];
}

export interface TheoryItem {
  q: string;
  ok: string;
  why: string;
  w: ReadonlyArray<readonly [string, string]>;
  c?: string;
}

export function createCollector(sub = "") {
  const templates: Template[] = [];
  const T = (
    id: string,
    tema: number,
    g: (r: Rng) => Item | null,
    kind: QuestionKind = "calcul",
  ): void => {
    templates.push({
      id: PREFIX + sub + id,
      tema,
      kind,
      generate: (r) => {
        const x = g(r);
        return (
          x && {
            context: x.ctx,
            figure: x.fig,
            prompt: x.q,
            correct: x.ok,
            correctWhy: x.why,
            wrong: x.wrong,
            concept: x.concept,
            formula: x.formula,
            steps: x.steps,
          }
        );
      },
    });
  };
  const TH = (id: string, tema: number, items: readonly TheoryItem[]): void =>
    items.forEach((it, k) =>
      T(
        `${id}_${k}`,
        tema,
        (r) => ({
          q: it.q,
          ok: it.ok,
          why: it.why,
          wrong: shuffle(r, it.w).slice(0, 3),
          concept: it.c,
        }),
        "teoria",
      ),
    );
  return { T, TH, templates };
}
