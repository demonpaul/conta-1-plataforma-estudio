import { describe, expect, it } from "vitest";
import { SUBJECTS, prefixPattern, subjectFromPath, subjectOfTemplate } from "./subjects";

describe("assignatures", () => {
  it("reconeix l'assignatura per la ruta", () => {
    expect(subjectFromPath("/comptabilitat-1/examen")?.id).toBe("c1");
    expect(subjectFromPath("/comptabilitat-2")?.id).toBe("c2");
    expect(subjectFromPath("/")).toBeNull();
    expect(subjectFromPath("/comptabilitat-22")).toBeNull();
  });
  it("reconeix l'assignatura per l'id de la plantilla", () => {
    expect(subjectOfTemplate("c2_t6_compra")).toBe("c2");
    expect(subjectOfTemplate("compra_iva")).toBe("c1");
  });
  it("escapa el guió baix del patró", () => {
    expect(prefixPattern(SUBJECTS.c2)).toBe("c2\\_%");
  });
});
