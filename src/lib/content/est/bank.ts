import { createBank } from "@/lib/engine";
import { pastTemplates } from "./passats";
import { templates as t1a4 } from "./t1-t4";
import { templates as t5a7 } from "./t5-t7";

/** Models amb xifres noves: els que surten a l'estudi i al simulacre. */
export const studyTemplates = [...t1a4, ...t5a7];

/** Tot el banc d'Estadística I, també les preguntes dels exàmens d'altres anys. */
export const bank = createBank([...studyTemplates, ...pastTemplates], new Map());
