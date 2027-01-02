import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEMES } from "./temes";
import { VIDEOS } from "./videos";

describe("vídeos d'Estadística I", () => {
  it("cobreixen tots els temes sense repetir-ne cap", () => {
    expect(VIDEOS.flatMap((v) => v.temes)).toEqual(TEMES.map((t) => t.n));
  });
  it("tenen vídeo i portada, i els capítols en ordre", () => {
    for (const v of VIDEOS) {
      for (const ext of ["mp4", "jpg"])
        expect(existsSync(`public/videos/est/episodi-${v.n}.${ext}`), `${v.n}.${ext}`).toBe(true);
      const at = v.chapters.map((c) => c.at);
      expect(at[0]).toBe(0);
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(at.at(-1)!).toBeLessThan(v.duration);
    }
  });
});
