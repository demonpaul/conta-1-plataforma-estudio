import { describe, expect, it } from "vitest";
import { isBalanced } from "@/lib/engine";
import { catalog } from "./accounts";
import { TEORIA } from "./teoria";
import { TEMES } from "./temes";

describe("teoria", () => {
  it("cobreix tots els temes i la classificació", () => {
    const temes = new Set(TEORIA.map((s) => s.tema).filter(Boolean));
    for (const t of TEMES) expect(temes.has(t.n), t.title).toBe(true);
    expect(TEORIA.some((s) => s.slug === "classificacio")).toBe(true);
  });

  it("tots els exemples quadren i fan servir comptes del quadre", () => {
    for (const s of TEORIA) {
      for (const ex of s.examples ?? []) {
        expect(isBalanced(ex.entry), `${s.slug}: ${ex.title}`).toBe(true);
        for (const l of [...ex.entry.debit, ...ex.entry.credit]) {
          expect(catalog.has(l.account), `${s.slug}: ${l.account}`).toBe(true);
        }
      }
    }
  });

  it("els slugs són únics", () => {
    expect(new Set(TEORIA.map((s) => s.slug)).size).toBe(TEORIA.length);
  });
});
