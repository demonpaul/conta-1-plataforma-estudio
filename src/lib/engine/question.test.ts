import { describe, expect, it } from "vitest";
import { entryKey, isBalanced, type Entry } from "./entry";
import {
  buildQuestion,
  createBank,
  failingSeeds,
  parseQuestionId,
  type Template,
} from "./question";
import {
  compraAmbIva,
  compteDesconegut,
  desquadrada,
  distractorsRepetits,
  llançaError,
  testCatalog,
} from "./test-fixtures";

const seeds = Array.from({ length: 500 }, (_, i) => i);

describe("buildQuestion", () => {
  it("és determinista", () => {
    expect(buildQuestion(compraAmbIva, 42, testCatalog)).toEqual(
      buildQuestion(compraAmbIva, 42, testCatalog),
    );
  });

  it("dóna sempre 4 opcions diferents i una sola correcta", () => {
    for (const s of seeds) {
      const q = buildQuestion(compraAmbIva, s, testCatalog);
      expect(q).not.toBeNull();
      if (!q) continue;
      expect(q.options).toHaveLength(4);
      expect(q.options.filter((o) => o.correct)).toHaveLength(1);
      expect(q.options[q.correctIndex]?.correct).toBe(true);
      const keys = q.options.map((o) => entryKey(o.value as Entry));
      expect(new Set(keys).size).toBe(4);
      expect(isBalanced(q.options[q.correctIndex]?.value as Entry)).toBe(true);
    }
  });

  it("reparteix la resposta correcta entre les quatre posicions", () => {
    const counts = [0, 0, 0, 0];
    for (const s of seeds) {
      const q = buildQuestion(compraAmbIva, s, testCatalog);
      if (q) counts[q.correctIndex] = (counts[q.correctIndex] ?? 0) + 1;
    }
    for (const c of counts) expect(c).toBeGreaterThan(80);
  });

  it.each<[string, Template]>([
    ["un assentament correcte que no quadra", desquadrada],
    ["distractors repetits o iguals a la correcta", distractorsRepetits],
    ["un compte que no existeix", compteDesconegut],
    ["una plantilla que llança un error", llançaError],
  ])("rebutja %s", (_, tpl) => {
    expect(buildQuestion(tpl, 1, testCatalog)).toBeNull();
  });

  it("rebutja llavors invàlides", () => {
    expect(buildQuestion(compraAmbIva, -1)).toBeNull();
    expect(buildQuestion(compraAmbIva, 1.5)).toBeNull();
    expect(buildQuestion(compraAmbIva, 2 ** 32)).toBeNull();
  });
});

describe("parseQuestionId", () => {
  it("accepta el format plantilla#llavor", () => {
    expect(parseQuestionId("test_compra_iva#42")).toEqual({
      templateId: "test_compra_iva",
      seed: 42,
    });
  });
  it.each(["", "abc", "abc#", "#1", "ABC#1", "a b#1", "abc#-1", "abc#1.5", "abc#99999999999"])(
    "rebutja %j",
    (id) => expect(parseQuestionId(id)).toBeNull(),
  );
});

describe("createBank", () => {
  const bank = createBank([compraAmbIva], testCatalog);

  it("regenera una pregunta a partir del seu id", () => {
    const q = buildQuestion(compraAmbIva, 7, testCatalog);
    expect(bank.question("test_compra_iva#7")).toEqual(q);
    expect(bank.question("inexistent#7")).toBeNull();
    expect(bank.question("brossa")).toBeNull();
  });

  it("filtra per tema", () => {
    expect(bank.byTema(1).map((t) => t.id)).toEqual(["test_compra_iva"]);
    expect(bank.byTema(2)).toEqual([]);
  });

  it("rebutja ids repetits o invàlids", () => {
    expect(() => createBank([compraAmbIva, compraAmbIva])).toThrow(/repetida/);
    expect(() => createBank([{ ...compraAmbIva, id: "Mal Id" }])).toThrow(/invàlid/);
  });
});

describe("failingSeeds", () => {
  it("una plantilla correcta no falla amb cap llavor", () => {
    expect(failingSeeds(compraAmbIva, seeds, testCatalog)).toEqual([]);
  });
  it("una plantilla defectuosa falla amb totes", () => {
    expect(failingSeeds(desquadrada, [1, 2, 3], testCatalog)).toEqual([1, 2, 3]);
  });
});
