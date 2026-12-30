import { createBank, type Template } from "@/lib/engine";
import { catalog } from "./accounts";

/**
 * Banc de preguntes d'assentaments de Comptabilitat I.
 * Cada plantilla nova s'afegeix aquí i `bank.test.ts` la valida automàticament amb 300 llavors.
 */
export { catalog };
export const templates: readonly Template[] = [];
export const bank = createBank(templates, catalog);
