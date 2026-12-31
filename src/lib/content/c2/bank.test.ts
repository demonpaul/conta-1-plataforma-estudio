import { describe, expect, it } from "vitest";
import { failingSeeds } from "@/lib/engine";
import { catalog } from "./accounts";
import { bank } from "./bank";
import { EXAM_DIST, TEMES } from "./temes";
import { bank as c1 } from "../bank";

const SEEDS = Array.from({ length: 300 }, (_, i) => i);

describe("banc de Comptabilitat II", () => {
  it("té 120 models i cap id coincideix amb els de Comptabilitat I", () => {
    expect(bank.templates).toHaveLength(120);
    expect(bank.templates.every((t) => t.id.startsWith("c2_"))).toBe(true);
    expect(c1.templates.some((t) => t.id.startsWith("c2_"))).toBe(false);
  });

  it.each(bank.templates.map((t) => [t.id, t] as const))(
    "%s genera una pregunta vàlida amb 300 llavors",
    (_, tpl) => {
      expect(failingSeeds(tpl, SEEDS, catalog)).toEqual([]);
    },
  );

  it("cada tema té preguntes i l'examen en suma 60", () => {
    for (const t of TEMES) expect(bank.byTema(t.n).length, t.title).toBeGreaterThan(0);
    expect(Object.values(EXAM_DIST).reduce((a, b) => a + b, 0)).toBe(60);
  });

  it("no fa servir 672/772 per a l'immobilitzat intangible", () => {
    expect(catalog.has("670") && catalog.has("770")).toBe(true);
    expect(catalog.has("672") || catalog.has("772")).toBe(false);
  });
});
