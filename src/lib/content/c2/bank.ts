import { createBank } from "@/lib/engine";
import { catalog } from "./accounts";
import { templates as t1a5 } from "./t1-t5";
import { templates as t6a10 } from "./t6-t10";
import { templates as t11a16 } from "./t11-t16";

/** Banc de preguntes de Comptabilitat II: 120 models en 16 temes. */
export const bank = createBank([...t1a5, ...t6a10, ...t11a16], catalog);
