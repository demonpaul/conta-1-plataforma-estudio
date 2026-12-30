import {
  type Account,
  type AccountClass,
  type Question,
  type Rng,
  randInt,
  round2,
} from "@/lib/engine";
import { buildRound } from "@/lib/classification";
import { type Bank } from "@/lib/engine";
import { pickQuestionIds } from "@/lib/study";
import { type PygExercise, type PygKey, PYG_QUESTIONS, generatePygExercise } from "./pyg";

export const EXAM_SIZES = { entries: 20, classification: 20 } as const;

/** Pes de cada part a la nota (sumen 1). La classificació val un 33 %. */
export const EXAM_WEIGHTS = { entries: 0.34, classification: 0.33, pyg: 0.33 } as const;

export interface Exam {
  entries: Question[];
  classification: Account[];
  pyg: PygExercise;
}

export interface ExamAnswers {
  entries: Array<number | null>;
  classification: Array<AccountClass | null>;
  pyg: Partial<Record<PygKey, number | null>>;
}

export function buildExam(
  bank: Bank,
  accounts: readonly Account[],
  temes: readonly number[],
  rng: Rng,
): Exam {
  const ids = pickQuestionIds(bank.templates, temes, EXAM_SIZES.entries, rng);
  const entries = ids.map((id) => bank.question(id)).filter((q): q is Question => q !== null);
  const classification = buildRound(accounts, EXAM_SIZES.classification, rng).map((i) => i.account);
  const pyg = generatePygExercise(rng);
  // Consumim un valor més perquè dues parts no comparteixin la mateixa seqüència d'atzar.
  randInt(rng, 0, 1);
  return { entries, classification, pyg };
}

export interface PartScore {
  correct: number;
  total: number;
  /** 0–10 */
  grade: number;
}

export interface ExamResult {
  entries: PartScore;
  classification: PartScore;
  pyg: PartScore & { perQuestion: Record<PygKey, boolean> };
  /** Nota final 0–10 amb dos decimals. */
  grade: number;
}

const part = (correct: number, total: number): PartScore => ({
  correct,
  total,
  grade: total ? round2((correct / total) * 10) : 0,
});

/** Una resposta numèrica és correcta si coincideix a menys d'un euro (arrodoniments). */
export const numericMatches = (given: number | null | undefined, expected: number) =>
  typeof given === "number" && Math.abs(given - expected) < 1;

export function gradeExam(exam: Exam, answers: ExamAnswers): ExamResult {
  const e = exam.entries.filter((q, i) => answers.entries[i] === q.correctIndex).length;
  const c = exam.classification.filter((a, i) => answers.classification[i] === a.cls).length;
  const perQuestion = Object.fromEntries(
    PYG_QUESTIONS.map(({ key }) => [key, numericMatches(answers.pyg[key], exam.pyg.answers[key])]),
  ) as Record<PygKey, boolean>;
  const p = Object.values(perQuestion).filter(Boolean).length;

  const entries = part(e, exam.entries.length);
  const classification = part(c, exam.classification.length);
  const pyg = { ...part(p, PYG_QUESTIONS.length), perQuestion };
  const grade = round2(
    entries.grade * EXAM_WEIGHTS.entries +
      classification.grade * EXAM_WEIGHTS.classification +
      pyg.grade * EXAM_WEIGHTS.pyg,
  );
  return { entries, classification, pyg, grade };
}
