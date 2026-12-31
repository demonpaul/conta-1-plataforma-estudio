import type { AccountNames, Bank, Template } from "@/lib/engine";
import type { SubjectId } from "@/lib/subjects";
import type { Tema } from "./temes";

/** El que necessiten les sessions d'estudi, d'examen i de fallades d'una assignatura. */
export interface SubjectContent {
  id: SubjectId;
  /** Totes les preguntes de l'assignatura. */
  bank: Bank;
  /** Les que surten a l'estudi, si no són totes (p. ex. sense les dels exàmens d'altres anys). */
  studyTemplates?: readonly Template[];
  temes: readonly Tema[];
  catalog: AccountNames;
  /** Llengua del contingut (la interfície sempre és en català). */
  lang: "ca" | "es";
}
