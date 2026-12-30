import { describe, expect, it } from "vitest";
import { createRng } from "@/lib/engine";
import { buildRound, classLabel, grade, summarize } from "./classification";
import { ACCOUNTS, CLASS_LABEL, catalog } from "./content/accounts";

describe("ronda de classificació", () => {
  it("tria comptes diferents", () => {
    const r = buildRound(ACCOUNTS, 20, createRng(1));
    expect(r).toHaveLength(20);
    expect(new Set(r.map((i) => i.account.code)).size).toBe(20);
  });

  it("cada ronda nova és diferent", () => {
    const a = buildRound(ACCOUNTS, 20, createRng(1)).map((i) => i.account.code);
    const b = buildRound(ACCOUNTS, 20, createRng(2)).map((i) => i.account.code);
    expect(a).not.toEqual(b);
  });

  it("no passa del total de comptes", () => {
    expect(buildRound(ACCOUNTS, 10_000, createRng(1))).toHaveLength(ACCOUNTS.length);
  });

  it("rebutja mides invàlides", () => {
    expect(() => buildRound(ACCOUNTS, 0, createRng(1))).toThrow(RangeError);
  });

  it("corregeix i resumeix", () => {
    const caixa = catalog.get("570")!;
    const proveidors = catalog.get("400")!;
    const answers = [grade(caixa, "A"), grade(proveidors, "A")];
    expect(answers.map((a) => a.correct)).toEqual([true, false]);
    const s = summarize(answers, catalog);
    expect(s).toMatchObject({ total: 2, correct: 1, percent: 50 });
    expect(s.byClass.A).toEqual({ total: 1, correct: 1 });
    expect(s.byClass.P).toEqual({ total: 1, correct: 0 });
  });

  it("indica els correctors", () => {
    expect(classLabel(catalog.get("281")!, CLASS_LABEL)).toBe("Actiu (en negatiu)");
    expect(classLabel(catalog.get("570")!, CLASS_LABEL)).toBe("Actiu");
  });
});
