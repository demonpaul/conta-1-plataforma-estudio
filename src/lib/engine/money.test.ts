import { describe, expect, it } from "vitest";
import { formatAmount, formatEuro, formatPercent, round2, sameAmount } from "./money";

describe("round2", () => {
  it("arrodoneix correctament els casos de coma flotant", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(-2.345)).toBe(-2.34);
  });
});

describe("sameAmount", () => {
  it("tolera menys de mig cèntim", () => {
    expect(sameAmount(100, 100.004)).toBe(true);
    expect(sameAmount(100, 100.01)).toBe(false);
  });
});

describe("formatAmount", () => {
  it.each([
    [0, "0"],
    [1000, "1.000"],
    [1234567.5, "1.234.567,50"],
    [12.3, "12,30"],
    [-4500, "\u22124.500"],
  ])("%s → %s", (x, s) => expect(formatAmount(x)).toBe(s));

  it("formata euros i percentatges", () => {
    expect(formatEuro(2500)).toBe("2.500 €");
    expect(formatPercent(0.21)).toBe("21 %");
  });
});
