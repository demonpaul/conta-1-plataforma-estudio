import { describe, expect, it } from "vitest";
import { createCatalog } from "./accounts";
import { entry, entryKey, entryText, hasPositiveAmounts, isBalanced, line } from "./entry";
import { testCatalog } from "./test-fixtures";

describe("assentaments", () => {
  const e = entry([line(1000, "600"), line(210, "472")], [line(1210, "400")]);

  it("detecta si quadra", () => {
    expect(isBalanced(e)).toBe(true);
    expect(isBalanced(entry([line(100, "600")], [line(99.99, "400")]))).toBe(false);
    expect(isBalanced(entry([], [line(100, "400")]))).toBe(false);
  });

  it("quadra amb decimals que en coma flotant no sumen exacte", () => {
    expect(isBalanced(entry([line(0.1, "600"), line(0.2, "472")], [line(0.3, "400")]))).toBe(true);
  });

  it("rebutja imports no positius", () => {
    expect(hasPositiveAmounts(e)).toBe(true);
    expect(hasPositiveAmounts(entry([line(0, "600")], [line(0, "400")]))).toBe(false);
    expect(hasPositiveAmounts(entry([line(Number.NaN, "600")], [line(1, "400")]))).toBe(false);
  });

  it("la clau no depèn de l'ordre de les línies", () => {
    const b = entry([line(210, "472"), line(1000, "600")], [line(1210, "400")]);
    expect(entryKey(b)).toBe(entryKey(e));
    const c = entry([line(1210, "400")], [line(1000, "600"), line(210, "472")]);
    expect(entryKey(c)).not.toBe(entryKey(e));
  });

  it("es mostra en el format de l'examen", () => {
    expect(entryText(testCatalog, e)).toBe(
      "1.000 Compres de mercaderies (600)   a Proveïdors (400) 1.210\n210 HP, IVA suportat (472)",
    );
  });
});

describe("catàleg", () => {
  it("rebutja comptes repetits o mal formats", () => {
    expect(() =>
      createCatalog([
        { code: "57", name: "x", cls: "A" },
        { code: "57", name: "y", cls: "A" },
      ]),
    ).toThrow(/repetit/);
    expect(() => createCatalog([{ code: "5a", name: "x", cls: "A" }])).toThrow(/invàlid/);
    expect(() => createCatalog([{ code: "572", name: " ", cls: "A" }])).toThrow(/sense nom/);
  });
});
