import { describe, expect, it } from "vitest";
import { ACCOUNTS, catalog } from "./accounts";

const byGroup = (g: string) => ACCOUNTS.filter((a) => a.code.startsWith(g));

describe("quadre de comptes", () => {
  it("té prou comptes per practicar i cap de repetit", () => {
    expect(ACCOUNTS.length).toBeGreaterThan(150);
    expect(catalog.size).toBe(ACCOUNTS.length);
    expect(new Set(ACCOUNTS.map((a) => a.name)).size).toBe(ACCOUNTS.length);
  });

  it("grup 6 és despesa i grup 7 és ingrés", () => {
    for (const a of byGroup("6")) expect(a.cls, a.code).toBe("G");
    for (const a of byGroup("7")) expect(a.cls, a.code).toBe("I");
  });

  it("grups 2 i 3 són actiu", () => {
    for (const a of [...byGroup("2"), ...byGroup("3")]) expect(a.cls, a.code).toBe("A");
  });

  it("amortitzacions acumulades i deterioraments de l'actiu són correctors", () => {
    for (const a of ACCOUNTS.filter((x) => /^(28|29|39|49|59)/.test(x.code))) {
      expect(a.contra, a.code).toBe(true);
      expect(a.cls, a.code).toBe("A");
    }
  });

  it.each([
    ["129", "PN"],
    ["130", "PN"],
    ["438", "P"],
    ["407", "A"],
    ["472", "A"],
    ["477", "P"],
    ["480", "A"],
    ["485", "P"],
    ["557", "PN"],
    ["558", "A"],
    ["5208", "P"],
    ["173", "P"],
    ["260", "A"],
    ["180", "P"],
  ])("el compte trampa %s és %s", (code, cls) => {
    expect(catalog.get(code)?.cls).toBe(cls);
  });

  it("cada compte corrector o trampa té una pista", () => {
    for (const a of ACCOUNTS.filter((x) => x.contra && !/^(282|29[0-8]|597)/.test(x.code))) {
      expect(a.note, a.code).toBeTruthy();
    }
  });
});
