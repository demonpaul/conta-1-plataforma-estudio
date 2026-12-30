import { describe, expect, it } from "vitest";
import { createRng } from "@/lib/engine";
import { ACCOUNTS } from "@/lib/content/accounts";
import { bank } from "@/lib/content/bank";
import { TEMES } from "@/lib/content/temes";
import { EXAM_SIZES, EXAM_WEIGHTS, buildExam, gradeExam, numericMatches } from "./exam";
import { PYG_QUESTIONS } from "./pyg";

const all = TEMES.map((t) => t.n);

describe("examen", () => {
  it("té les tres parts amb la mida prevista", () => {
    const ex = buildExam(bank, ACCOUNTS, all, createRng(1));
    expect(ex.entries).toHaveLength(EXAM_SIZES.entries);
    expect(ex.classification).toHaveLength(EXAM_SIZES.classification);
    expect(ex.pyg.saldos.length).toBeGreaterThan(15);
  });

  it("els pesos sumen 1", () => {
    expect(EXAM_WEIGHTS.entries + EXAM_WEIGHTS.classification + EXAM_WEIGHTS.pyg).toBeCloseTo(
      1,
      10,
    );
  });

  it("tot correcte és un 10 i tot en blanc és un 0", () => {
    const ex = buildExam(bank, ACCOUNTS, all, createRng(2));
    const perfect = gradeExam(ex, {
      entries: ex.entries.map((q) => q.correctIndex),
      classification: ex.classification.map((a) => a.cls),
      pyg: ex.pyg.answers,
    });
    expect(perfect.grade).toBe(10);
    const blank = gradeExam(ex, { entries: [], classification: [], pyg: {} });
    expect(blank.grade).toBe(0);
  });

  it("pondera cada part", () => {
    const ex = buildExam(bank, ACCOUNTS, all, createRng(3));
    const onlyClass = gradeExam(ex, {
      entries: [],
      classification: ex.classification.map((a) => a.cls),
      pyg: {},
    });
    expect(onlyClass.grade).toBeCloseTo(3.3, 2);
    expect(onlyClass.classification).toMatchObject({ correct: 20, total: 20, grade: 10 });
  });

  it("accepta diferències de menys d'un euro a la PyG", () => {
    expect(numericMatches(1000.4, 1000)).toBe(true);
    expect(numericMatches(1001, 1000)).toBe(false);
    expect(numericMatches(null, 0)).toBe(false);
    expect(PYG_QUESTIONS).toHaveLength(6);
  });
});
