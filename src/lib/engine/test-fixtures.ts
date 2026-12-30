import { createCatalog } from "./accounts";
import { entry, line } from "./entry";
import { randInt } from "./rng";
import type { Template } from "./question";

/** Catàleg mínim per a les proves del motor (no és el contingut real de l'app). */
export const testCatalog = createCatalog([
  { code: "300", name: "Mercaderies", cls: "A" },
  { code: "400", name: "Proveïdors", cls: "P" },
  { code: "472", name: "HP, IVA suportat", cls: "A" },
  { code: "572", name: "Bancs c/c", cls: "A" },
  { code: "600", name: "Compres de mercaderies", cls: "G" },
]);

/** Plantilla correcta: compra de mercaderies amb IVA a crèdit. */
export const compraAmbIva: Template = {
  id: "test_compra_iva",
  tema: 1,
  kind: "assentament",
  generate: (r) => {
    const base = randInt(r, 10, 200) * 100;
    const iva = Math.round(base * 0.21 * 100) / 100;
    return {
      prompt: `Comprem mercaderies per ${base} € + 21 % d'IVA a crèdit.`,
      correct: entry([line(base, "600"), line(iva, "472")], [line(base + iva, "400")]),
      correctWhy: "La compra va a 600, l'IVA a 472 i el deute amb el proveïdor a 400.",
      wrong: [
        [
          entry([line(base + iva, "600")], [line(base + iva, "400")]),
          "L'IVA suportat no és més cost.",
        ],
        [
          entry([line(base, "300"), line(iva, "472")], [line(base + iva, "400")]),
          "Les compres no van a 300.",
        ],
        [
          entry([line(base, "600"), line(iva, "472")], [line(base + iva, "572")]),
          "És a crèdit, no al comptat.",
        ],
        [entry([line(base, "600")], [line(base, "400")]), "Falta l'IVA."],
      ],
    };
  },
};

export const desquadrada: Template = {
  id: "test_desquadrada",
  tema: 1,
  kind: "assentament",
  generate: () => ({
    prompt: "x",
    correct: entry([line(100, "600")], [line(90, "400")]),
    correctWhy: "",
    wrong: [
      ["a", ""],
      ["b", ""],
      ["c", ""],
    ],
  }),
};

export const distractorsRepetits: Template = {
  id: "test_repetits",
  tema: 1,
  kind: "teoria",
  generate: () => ({
    prompt: "Quina és la correcta?",
    correct: "Opció A",
    correctWhy: "",
    wrong: [
      ["Opció B", ""],
      ["opció b ", ""],
      ["Opció A", ""],
    ],
  }),
};

export const compteDesconegut: Template = {
  id: "test_compte_desconegut",
  tema: 2,
  kind: "assentament",
  generate: () => ({
    prompt: "x",
    correct: entry([line(100, "999")], [line(100, "400")]),
    correctWhy: "",
    wrong: [
      ["a", ""],
      ["b", ""],
      ["c", ""],
    ],
  }),
};

export const llançaError: Template = {
  id: "test_error",
  tema: 2,
  kind: "calcul",
  generate: () => {
    throw new Error("boom");
  },
};
