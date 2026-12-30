import { createBank, createCatalog, type Template } from "@/lib/engine";

/**
 * Banc de preguntes de Comptabilitat I.
 * Buit fins que es defineixi el contingut: cada plantilla nova s'afegeix aquí i
 * `bank.test.ts` la valida automàticament amb 300 llavors.
 */
export const catalog = createCatalog([]);
export const templates: readonly Template[] = [];
export const bank = createBank(templates, catalog);
