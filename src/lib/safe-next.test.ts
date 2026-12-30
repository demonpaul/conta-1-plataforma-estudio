import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it.each([
    ["/examen", "/examen"],
    ["/fallades?x=1", "/fallades?x=1"],
    [null, "/"],
    ["", "/"],
    ["https://evil.com", "/"],
    ["//evil.com", "/"],
    ["/\\evil.com", "/"],
    ["examen", "/"],
  ])("%j → %j", (input, out) => expect(safeNext(input)).toBe(out));
});
