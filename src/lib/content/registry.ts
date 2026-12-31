import type { SubjectId } from "@/lib/subjects";
import { c1 } from "./c1";
import { c2 } from "./c2";
import { est } from "./est";
import type { SubjectContent } from "./subject-content";

/** Tot el contingut junt: només per al servidor, perquè el navegador no carregui els bancs que no fa servir. */
export const CONTENT: Readonly<Record<SubjectId, SubjectContent>> = { c1, c2, est };
