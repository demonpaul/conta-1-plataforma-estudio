import { type Bank, type Question, type Rng, round2, shuffle } from "@/lib/engine";
import { pickQuestionIds } from "@/lib/study";

export interface TestExamSpec {
  /** Preguntes de cada tema. */
  dist: Readonly<Record<number, number>>;
  /** Punts que resta cada error (un encert en suma 1). */
  penalty: number;
}

/** Examen tipus test: el nombre de preguntes de cada tema és fix i l'ordre es barreja. */
export function buildTestExam(bank: Bank, spec: TestExamSpec, rng: Rng): Question[] {
  const ids = Object.entries(spec.dist).flatMap(([tema, n]) =>
    n > 0 ? pickQuestionIds(bank.templates, [Number(tema)], n, rng) : [],
  );
  return shuffle(rng, ids)
    .map((id) => bank.question(id))
    .filter((q): q is Question => q !== null);
}

export interface TestExamResult {
  correct: number;
  wrong: number;
  blank: number;
  /** Nota de 0 a 10 amb dos decimals. */
  grade: number;
  byTema: ReadonlyMap<number, { correct: number; wrong: number; blank: number }>;
}

export function gradeTestExam(
  questions: readonly Question[],
  answers: ReadonlyArray<number | null | undefined>,
  penalty: number,
): TestExamResult {
  const byTema = new Map<number, { correct: number; wrong: number; blank: number }>();
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  questions.forEach((q, i) => {
    const s = byTema.get(q.tema) ?? { correct: 0, wrong: 0, blank: 0 };
    const a = answers[i];
    if (a === null || a === undefined) {
      blank++;
      s.blank++;
    } else if (a === q.correctIndex) {
      correct++;
      s.correct++;
    } else {
      wrong++;
      s.wrong++;
    }
    byTema.set(q.tema, s);
  });
  const n = questions.length;
  const grade = n ? round2(Math.max(0, ((correct - penalty * wrong) / n) * 10)) : 0;
  return { correct, wrong, blank, grade, byTema };
}
