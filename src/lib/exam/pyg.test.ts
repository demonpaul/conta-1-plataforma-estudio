import { describe, expect, it } from "vitest";
import { createRng, round2 } from "@/lib/engine";
import { catalog } from "@/lib/content/accounts";
import { generatePygExercise, parseAmountInput } from "./pyg";

describe("exercici de PyG i balanç", () => {
  const seeds = Array.from({ length: 500 }, (_, i) => i);

  it("el balanç quadra sempre: actiu = patrimoni net + passiu", () => {
    for (const s of seeds) {
      const { answers: a } = generatePygExercise(createRng(s));
      expect(round2(a.anc + a.ac), `llavor ${s}`).toBeCloseTo(round2(a.pn + a.pnc + a.pc), 2);
    }
  });

  it("el balanç de comprovació quadra: saldos deutors = saldos creditors", () => {
    for (const s of seeds) {
      const { saldos } = generatePygExercise(createRng(s));
      const d = round2(saldos.filter((x) => x.side === "D").reduce((t, x) => t + x.amount, 0));
      const h = round2(saldos.filter((x) => x.side === "H").reduce((t, x) => t + x.amount, 0));
      expect(d, `llavor ${s}`).toBeCloseTo(h, 2);
    }
  });

  it("tots els saldos són positius, de comptes coneguts i sense repetir", () => {
    for (const s of seeds) {
      const { saldos, answers } = generatePygExercise(createRng(s));
      for (const x of saldos) {
        expect(x.amount, `${x.code} llavor ${s}`).toBeGreaterThan(0);
        expect(catalog.has(x.code), x.code).toBe(true);
      }
      expect(new Set(saldos.map((x) => x.code)).size).toBe(saldos.length);
      expect(saldos.find((x) => x.code === "100")!.amount).toBeGreaterThanOrEqual(3000);
      expect(answers.anc).toBeGreaterThan(0);
    }
  });

  it("el resultat és ingressos menys despeses", () => {
    const { saldos, answers } = generatePygExercise(createRng(7));
    const pyg = saldos.filter((x) => /^[67]/.test(x.code));
    const r = round2(pyg.reduce((t, x) => t + (x.side === "H" ? x.amount : -x.amount), 0));
    expect(answers.resultat).toBeCloseTo(r, 2);
  });

  it("és determinista", () => {
    expect(generatePygExercise(createRng(3))).toEqual(generatePygExercise(createRng(3)));
  });
});

describe("parseAmountInput", () => {
  it.each([
    ["12.345,67", 12345.67],
    ["12345,67", 12345.67],
    ["12345.67", 12345.67],
    ["12.345", 12345],
    ["1 200 €", 1200],
    ["-1.500", -1500],
    ["\u22121500", -1500],
    ["0", 0],
  ])("%j → %d", (raw, n) => expect(parseAmountInput(raw)).toBe(n));

  it.each(["", "abc", "1,2,3", "--5"])("rebutja %j", (raw) =>
    expect(parseAmountInput(raw)).toBeNull(),
  );
});
