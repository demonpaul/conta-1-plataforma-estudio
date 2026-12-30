import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEMES } from "./temes";
import { APUNTES } from "./teoria";
import { VIDEOS } from "./videos";

const toNumber = (s: string) => Number(s.replaceAll(".", "").replace(",", ".").replace("−", "-"));

describe("apunts de Comptabilitat II", () => {
  it("tots els assentaments amb xifres quadren", () => {
    let checked = 0;
    for (const s of APUNTES)
      for (const b of s.blocks) {
        if (b.k !== "as") continue;
        const d = b.debit.reduce((t, l) => t + toNumber(l.amount), 0);
        const h = b.credit.reduce((t, l) => t + toNumber(l.amount), 0);
        if (Number.isNaN(d) || Number.isNaN(h)) continue; // esquemes generals, sense imports
        checked++;
        expect(Math.abs(d - h), `${s.title}: ${b.t}`).toBeLessThan(0.02);
      }
    expect(checked).toBeGreaterThan(200);
  });

  it("no hi ha cap 672/772 (l'intangible va a 670/770)", () => {
    for (const s of APUNTES)
      for (const b of s.blocks)
        if (b.k === "as")
          for (const l of [...b.debit, ...b.credit]) expect(["672", "772"]).not.toContain(l.code);
  });

  it("només conté etiquetes de text, llistes, taules i MathML", () => {
    const tags = new Set(
      [...JSON.stringify(APUNTES).matchAll(/<\/?([a-zA-Z0-9]+)/g)].map((m) => m[1]!.toLowerCase()),
    );
    for (const t of tags)
      expect(t).toMatch(/^(b|i|ul|ol|li|table|tr|td|th|br|math|semantics|annotation|m[a-z]+)$/);
    expect(JSON.stringify(APUNTES)).not.toMatch(/on[a-z]+=|javascript:/i);
  });

  it("els apartats tenen ids únics", () => {
    expect(new Set(APUNTES.map((s) => s.slug)).size).toBe(APUNTES.length);
  });
});

describe("vídeos de Comptabilitat II", () => {
  it("cobreixen els 16 temes sense repetir-ne cap", () => {
    expect(VIDEOS.flatMap((v) => v.temes).sort((a, b) => a - b)).toEqual(TEMES.map((t) => t.n));
  });
  it("tenen vídeo, subtítols i portada, i els capítols en ordre", () => {
    for (const v of VIDEOS) {
      for (const ext of ["mp4", "vtt", "jpg"])
        expect(existsSync(`public/videos/c2/episodi-${v.n}.${ext}`), `${v.n}.${ext}`).toBe(true);
      const at = v.chapters.map((c) => c.at);
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(at.at(-1)!).toBeLessThan(v.duration);
    }
  });
});
