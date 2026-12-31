import { describe, expect, it } from "vitest";
import { createRng, failingSeeds } from "@/lib/engine";
import { buildTestExam } from "@/lib/exam/test-exam";
import { SUBJECTS, subjectOfTemplate } from "@/lib/subjects";
import { APUNTES } from "./teoria";
import { bank, studyTemplates } from "./bank";
import { comb, n, phi, quantile } from "./helpers";
import { est } from ".";
import { PAST_EXAMS } from "./passats";
import { EXAM_SPEC, TEMES, pastExamSpec } from "./temes";

const SEEDS = Array.from({ length: 300 }, (_, i) => i);

describe("càlculs", () => {
  it("la N(0, 1) coincideix amb la taula", () => {
    const taula: Array<[number, number]> = [
      [0, 0.5],
      [0.67, 0.7486],
      [1, 0.8413],
      [1.28, 0.8997],
      [1.5, 0.9332],
      [1.96, 0.975],
      [2, 0.9772],
      [-1, 0.1587],
      [-1.5, 0.0668],
      [3, 0.9987],
    ];
    for (const [z, p] of taula) expect(phi(z), `z = ${z}`).toBe(p);
  });
  it("format, combinacions i quantils", () => {
    expect([n(1234.5), n(-0.25), n(0.1 + 0.2), n(-0.00001), n(1000000)]).toEqual([
      "1.234,5",
      "−0,25",
      "0,3",
      "0",
      "1.000.000",
    ]);
    expect(comb(8, 3)).toBe(56);
    expect(quantile([1, 2, 3], [5, 5, 10], 0.5)).toBe(2);
    expect(quantile([1, 2, 3], [5, 4, 11], 0.5)).toBe(3);
  });
});

describe("banc d'Estadística I", () => {
  it.each(bank.templates.map((t) => [t.id, t] as const))("%s genera preguntes vàlides", (_, t) => {
    expect(failingSeeds(t, SEEDS)).toEqual([]);
    expect(subjectOfTemplate(t.id)).toBe("est");
  });

  it("cap text conté NaN, undefined ni infinits", () => {
    for (const t of bank.templates)
      for (const s of SEEDS.slice(0, 60))
        expect(JSON.stringify(bank.question(`${t.id}#${s}`)), t.id).not.toMatch(
          /NaN|undefined|Infinity/,
        );
  });

  it("les probabilitats correctes són entre 0 i 1", () => {
    for (const t of studyTemplates.filter((x) => x.tema === 5 && x.kind === "calcul"))
      for (const s of SEEDS.slice(0, 60)) {
        const q = bank.question(`${t.id}#${s}`)!;
        const v = q.options[q.correctIndex]!.value as string;
        if (v.includes("€")) continue;
        const x = Number(v.replace(",", "."));
        expect(x > 0 && x < 1, `${q.id}: ${v}`).toBe(true);
      }
  });

  it("cada tema té preguntes i apunts, i el simulacre en suma 18", () => {
    for (const t of TEMES) {
      expect(studyTemplates.some((x) => x.tema === t.n)).toBe(true);
      expect(APUNTES.some((s) => s.tema === t.n)).toBe(true);
    }
    const e = buildTestExam(est, EXAM_SPEC, createRng(3));
    expect(e).toHaveLength(18);
    expect(e.some((q) => q.templateId.includes("est_ex_"))).toBe(false);
  });

  it("els exàmens anteriors es fan sencers i en ordre", () => {
    for (const e of PAST_EXAMS) {
      const qs = buildTestExam(est, pastExamSpec(e.id)!, createRng(1));
      expect(qs.map((q) => q.templateId)).toEqual(e.templates);
    }
    expect(pastExamSpec("no")).toBeNull();
  });

  it("la secció d'exàmens anteriors és a la navegació", () => {
    expect(SUBJECTS.est.sections.map((s) => s.slug)).toContain("anteriors");
  });
});
