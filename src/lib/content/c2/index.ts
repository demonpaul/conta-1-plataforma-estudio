import type { SubjectContent } from "../subject-content";
import { catalog } from "./accounts";
import { bank } from "./bank";
import { TEMES } from "./temes";

export const c2: SubjectContent = { id: "c2", bank, temes: TEMES, catalog, lang: "es" };
