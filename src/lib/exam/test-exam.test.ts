import { describe, expect, it } from "vitest";
import { bank } from "@/lib/content/c2/bank";
import { EXAM_SPEC } from "@/lib/content/c2/temes";
import { createRng } from "@/lib/engine";
import { buildTestExam, gradeTestExam } from "./test-exam";

describe("examen tipus test", () => {
  const exam = buildTestExam({ bank }, EXAM_SPEC, createRng(7));

  it("té 60 preguntes amb el repartiment per temes", () => {
    expect(exam).toHaveLength(60);
    for (const [tema, n] of Object.entries(EXAM_SPEC.dist!))
      expect(exam.filter((q) => q.tema === Number(tema))).toHaveLength(n);
  });

  it("no repeteix cap model dins d'un examen", () => {
    for (let s = 0; s < 40; s++) {
      const e = buildTestExam({ bank }, EXAM_SPEC, createRng(s));
      expect(new Set(e.map((q) => q.templateId)).size).toBe(60);
    }
  });

  it("és reproduïble amb la mateixa llavor", () => {
    expect(buildTestExam({ bank }, EXAM_SPEC, createRng(7)).map((q) => q.id)).toEqual(
      exam.map((q) => q.id),
    );
  });

  it("resta 0,25 per error, no resta els blancs i no baixa de zero", () => {
    const wrongOf = (i: number) => (exam[i]!.correctIndex + 1) % 4;
    const mixed = exam.map((q, i) => (i < 40 ? q.correctIndex : i < 52 ? wrongOf(i) : null));
    const r = gradeTestExam(exam, mixed, 0.25);
    expect([r.correct, r.wrong, r.blank]).toEqual([40, 12, 8]);
    expect(r.grade).toBe(6.17);
    expect(
      gradeTestExam(
        exam,
        exam.map((_, i) => wrongOf(i)),
        0.25,
      ).grade,
    ).toBe(0);
    expect(gradeTestExam(exam, [], 0.25).blank).toBe(60);
  });
});
