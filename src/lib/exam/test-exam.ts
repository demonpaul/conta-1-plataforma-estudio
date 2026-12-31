import type { SubjectContent } from "@/lib/content/subject-content";
import { type Bank, type Question, type Rng, randInt, round2, shuffle } from "@/lib/engine";
import { pickQuestionIds } from "@/lib/study";

export interface TestExamSpec {
  /** Preguntes de cada tema, triades a l'atzar. */
  dist?: Readonly<Record<number, number>>;
  /** Plantilles fixes i en ordre (exàmens d'altres anys). Si hi són, `dist` no compta. */
  fixed?: readonly string[];
  /** Punts que resta cada error (un encert en suma 1). */
  penalty: number;
}

/** Quantes preguntes de cada tema té un examen. */
export function examDistribution(bank: Bank, spec: TestExamSpec): Readonly<Record<number, number>> {
  if (!spec.fixed) return spec.dist ?? {};
  const dist: Record<number, number> = {};
  for (const id of spec.fixed) {
    const tema = bank.get(id)?.tema;
    if (tema !== undefined) dist[tema] = (dist[tema] ?? 0) + 1;
  }
  return dist;
}

/** Examen tipus test: a l'atzar (barrejat, amb un nombre fix per tema) o amb unes preguntes concretes. */
export function buildTestExam(
  { bank, studyTemplates }: Pick<SubjectContent, "bank" | "studyTemplates">,
  spec: TestExamSpec,
  rng: Rng,
): Question[] {
  const ids = spec.fixed
    ? spec.fixed.map((id) => `${id}#${randInt(rng, 0, 0x7fffffff)}`)
    : shuffle(
        rng,
        Object.entries(spec.dist ?? {}).flatMap(([tema, n]) =>
          n > 0 ? pickQuestionIds(studyTemplates ?? bank.templates, [Number(tema)], n, rng) : [],
        ),
      );
  return ids.map((id) => bank.question(id)).filter((q): q is Question => q !== null);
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
