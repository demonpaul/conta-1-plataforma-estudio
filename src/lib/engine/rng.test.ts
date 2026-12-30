import { describe, expect, it } from "vitest";
import { createRng, pick, randInt, shuffle } from "./rng";

describe("createRng", () => {
  it("és determinista per a la mateixa llavor", () => {
    const a = createRng(42);
    const b = createRng(42);
    expect(Array.from({ length: 10 }, a)).toEqual(Array.from({ length: 10 }, b));
  });

  it("dóna seqüències diferents per a llavors diferents", () => {
    expect(createRng(1)()).not.toEqual(createRng(2)());
  });

  it("retorna valors a [0, 1)", () => {
    const r = createRng(7);
    for (let i = 0; i < 10_000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("randInt", () => {
  it("cobreix tot l'interval i no en surt", () => {
    const r = createRng(3);
    const seen = new Set<number>();
    for (let i = 0; i < 5_000; i++) {
      const v = randInt(r, 1, 6);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
      seen.add(v);
    }
    expect(seen.size).toBe(6);
  });

  it("rebutja intervals invàlids", () => {
    expect(() => randInt(createRng(1), 5, 1)).toThrow(RangeError);
  });
});

describe("pick i shuffle", () => {
  it("pick rebutja una llista buida", () => {
    expect(() => pick(createRng(1), [])).toThrow(RangeError);
  });

  it("shuffle conserva els elements i no modifica l'original", () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(createRng(9), original);
    expect(original).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...out].sort((x, y) => x - y)).toEqual(original);
  });
});
