import { describe, expect, it } from "vitest";
import { createRng } from "@/lib/engine";
import { templates } from "./content/bank";
import { pickQuestionIds } from "./study";

describe("pickQuestionIds", () => {
  it("només tria plantilles dels temes escollits", () => {
    const ids = pickQuestionIds(templates, [3, 6], 30, createRng(1));
    expect(ids).toHaveLength(30);
    for (const id of ids) expect(id).toMatch(/^t(3|6)_/);
  });

  it("no repeteix la mateixa plantilla dues vegades seguides", () => {
    const ids = pickQuestionIds(templates, [1], 40, createRng(2)).map((id) => id.split("#")[0]);
    for (let i = 1; i < ids.length; i++) expect(ids[i]).not.toBe(ids[i - 1]);
  });

  it("reparteix les plantilles de manera equilibrada", () => {
    const pool = templates.filter((t) => t.tema === 4).length;
    const ids = pickQuestionIds(templates, [4], pool * 3, createRng(3)).map(
      (id) => id.split("#")[0],
    );
    const counts = new Map<string, number>();
    for (const id of ids) counts.set(id!, (counts.get(id!) ?? 0) + 1);
    for (const c of counts.values()) expect(c).toBe(3);
  });

  it("retorna una llista buida si no hi ha temes", () => {
    expect(pickQuestionIds(templates, [], 10, createRng(1))).toEqual([]);
  });
});
