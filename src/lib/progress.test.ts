import { describe, expect, it } from "vitest";
import { nextProgress } from "./progress";

describe("nextProgress", () => {
  it("fallar suma un error i reinicia la ratxa", () => {
    expect(nextProgress({ fails: 1, streak: 2, mastered: false }, false, 3)).toEqual({
      fails: 2,
      streak: 0,
      mastered: false,
    });
  });

  it("un model fallat es domina amb 3 encerts seguits", () => {
    let p = nextProgress(undefined, false, 3);
    p = nextProgress(p, true, 3);
    p = nextProgress(p, true, 3);
    expect(p.mastered).toBe(false);
    p = nextProgress(p, true, 3);
    expect(p).toEqual({ fails: 1, streak: 3, mastered: true });
  });

  it("tornar a fallar un model dominat el torna a les fallades", () => {
    expect(nextProgress({ fails: 1, streak: 3, mastered: true }, false, 3).mastered).toBe(false);
  });

  it("un encert d'un model mai fallat no el posa a les fallades", () => {
    expect(nextProgress(undefined, true, 3)).toEqual({ fails: 0, streak: 1, mastered: true });
  });
});
