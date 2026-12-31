import type { AccountNames } from "./accounts";
import { type Entry, entryKey, hasPositiveAmounts, isBalanced } from "./entry";
import { type Rng, createRng, shuffle } from "./rng";

export type OptionValue = string | Entry;

export type QuestionKind = "assentament" | "calcul" | "teoria";

/** Dades que acompanyen l'enunciat: una taula, un diagrama de tija i fulles o un diagrama de caixa. */
export type Figure =
  | { kind: "table"; head: readonly string[]; rows: ReadonlyArray<readonly string[]> }
  | { kind: "text"; text: string }
  | {
      kind: "boxplot";
      min: number;
      q1: number;
      median: number;
      q3: number;
      max: number;
      outliers: readonly number[];
    };

/** El que retorna una plantilla per a una llavor concreta. */
export interface Generated {
  context?: string;
  figure?: Figure;
  prompt: string;
  correct: OptionValue;
  correctWhy: string;
  /** Distractors amb l'explicació de per què són incorrectes. Calen almenys 3 de vàlids i diferents. */
  wrong: ReadonlyArray<readonly [OptionValue, string]>;
  concept?: string;
  formula?: string;
  steps?: readonly string[];
}

export interface Template {
  id: string;
  tema: number;
  kind: QuestionKind;
  generate: (rng: Rng) => Generated | null;
}

export interface Option {
  value: OptionValue;
  why: string;
  correct: boolean;
}

export interface Question {
  /** `plantilla#llavor`: identifica la pregunta i permet regenerar-la. */
  id: string;
  templateId: string;
  seed: number;
  tema: number;
  kind: QuestionKind;
  context: string;
  figure: Figure | null;
  prompt: string;
  options: readonly Option[];
  correctIndex: number;
  concept: string;
  formula: string;
  steps: readonly string[];
}

export const OPTIONS_PER_QUESTION = 4;
const MAX_TRIES = 40;
const MAX_SEED = 0xffffffff;

const isEntry = (v: OptionValue): v is Entry => typeof v !== "string";

function optionKey(v: OptionValue): string {
  return isEntry(v) ? `A:${entryKey(v)}` : `T:${v.trim().toLowerCase()}`;
}

function usesKnownAccounts(v: OptionValue, catalog?: AccountNames): boolean {
  if (!catalog || !isEntry(v)) return true;
  return [...v.debit, ...v.credit].every((l) => l.name !== undefined || catalog.has(l.account));
}

function validOption(v: OptionValue, catalog?: AccountNames): boolean {
  if (isEntry(v)) return hasPositiveAmounts(v) && usesKnownAccounts(v, catalog);
  return v.trim().length > 0;
}

/**
 * Construeix la pregunta per a una llavor. És determinista: mateixa plantilla i llavor → mateixa pregunta,
 * amb les opcions en el mateix ordre. Retorna null si la plantilla no aconsegueix una pregunta vàlida.
 *
 * Una pregunta és vàlida si: la resposta correcta és vàlida (i, si és un assentament, quadra), hi ha
 * 3 distractors vàlids diferents entre ells i de la correcta, i tots els comptes existeixen al catàleg.
 */
export function buildQuestion(
  tpl: Template,
  seed: number,
  catalog?: AccountNames,
): Question | null {
  if (!Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) return null;
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const rng = createRng((seed * 7919 + attempt * 104729 + 17) >>> 0);
    let g: Generated | null;
    try {
      g = tpl.generate(rng);
    } catch {
      continue;
    }
    if (!g || !g.prompt.trim() || !validOption(g.correct, catalog)) continue;
    if (isEntry(g.correct) && !isBalanced(g.correct)) continue;

    const seen = new Set([optionKey(g.correct)]);
    const wrong: Option[] = [];
    for (const [value, why] of g.wrong) {
      if (!validOption(value, catalog)) continue;
      const key = optionKey(value);
      if (seen.has(key)) continue;
      seen.add(key);
      wrong.push({ value, why, correct: false });
      if (wrong.length === OPTIONS_PER_QUESTION - 1) break;
    }
    if (wrong.length < OPTIONS_PER_QUESTION - 1) continue;

    const options = shuffle(rng, [
      { value: g.correct, why: g.correctWhy, correct: true },
      ...wrong,
    ]);
    return {
      id: `${tpl.id}#${seed}`,
      templateId: tpl.id,
      seed,
      tema: tpl.tema,
      kind: tpl.kind,
      context: g.context ?? "",
      figure: g.figure ?? null,
      prompt: g.prompt,
      options,
      correctIndex: options.findIndex((o) => o.correct),
      concept: g.concept ?? "",
      formula: g.formula ?? "",
      steps: g.steps ?? [],
    };
  }
  return null;
}

/** Llegeix `plantilla#llavor`. Retorna null si el format no és vàlid. */
export function parseQuestionId(id: string): { templateId: string; seed: number } | null {
  const m = /^([a-z0-9_]{1,80})#(\d{1,10})$/.exec(id);
  if (!m) return null;
  const seed = Number(m[2]);
  if (seed > MAX_SEED) return null;
  return { templateId: m[1] as string, seed };
}

export interface Bank {
  templates: readonly Template[];
  get: (templateId: string) => Template | undefined;
  byTema: (tema: number) => readonly Template[];
  /** Regenera una pregunta a partir del seu id (ús al servidor per recalcular notes). */
  question: (id: string) => Question | null;
}

export function createBank(templates: readonly Template[], catalog?: AccountNames): Bank {
  const byId = new Map<string, Template>();
  for (const t of templates) {
    if (!/^[a-z0-9_]{1,80}$/.test(t.id)) throw new Error(`Id de plantilla invàlid: "${t.id}"`);
    if (byId.has(t.id)) throw new Error(`Plantilla repetida: ${t.id}`);
    byId.set(t.id, t);
  }
  return {
    templates,
    get: (id) => byId.get(id),
    byTema: (tema) => templates.filter((t) => t.tema === tema),
    question: (id) => {
      const parsed = parseQuestionId(id);
      const tpl = parsed && byId.get(parsed.templateId);
      return parsed && tpl ? buildQuestion(tpl, parsed.seed, catalog) : null;
    },
  };
}

/** Prova una plantilla amb moltes llavors i retorna les que no donen una pregunta vàlida. */
export function failingSeeds(
  tpl: Template,
  seeds: Iterable<number>,
  catalog?: AccountNames,
): number[] {
  const bad: number[] = [];
  for (const s of seeds) if (!buildQuestion(tpl, s, catalog)) bad.push(s);
  return bad;
}
