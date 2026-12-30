import { createBank, type Template } from "@/lib/engine";
import { catalog } from "./accounts";
import { tema1, tema2, tema3, tema4, tema5 } from "./assentaments/t1-t5";
import { tema6, tema7, tema8, tema9, tema10 } from "./assentaments/t6-t10";

/**
 * Banc de preguntes d'assentaments de Comptabilitat I.
 * Cada plantilla nova s'afegeix aquí i `bank.test.ts` la valida automàticament amb 300 llavors.
 */
export { catalog };
export const templates: readonly Template[] = [
  ...tema1,
  ...tema2,
  ...tema3,
  ...tema4,
  ...tema5,
  ...tema6,
  ...tema7,
  ...tema8,
  ...tema9,
  ...tema10,
];
export const bank = createBank(templates, catalog);
