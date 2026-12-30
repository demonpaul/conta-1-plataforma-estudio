import { describe, expect, it } from "vitest";
import { failingSeeds } from "@/lib/engine";
import { catalog, templates } from "./bank";

const SEEDS = Array.from({ length: 300 }, (_, i) => i);

describe("banc de Comptabilitat I", () => {
  it("té ids de plantilla únics", () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
  });

  it.each(templates.map((t) => [t.id, t] as const))(
    "%s genera una pregunta vàlida amb 300 llavors",
    (_, tpl) => {
      expect(failingSeeds(tpl, SEEDS, catalog)).toEqual([]);
    },
  );
});
