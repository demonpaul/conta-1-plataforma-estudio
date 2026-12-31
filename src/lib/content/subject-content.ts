import type { AccountNames, Bank } from "@/lib/engine";
import type { SubjectId } from "@/lib/subjects";
import type { Tema } from "./temes";

/** El que necessiten les sessions d'estudi, d'examen i de fallades d'una assignatura. */
export interface SubjectContent {
  id: SubjectId;
  bank: Bank;
  temes: readonly Tema[];
  catalog: AccountNames;
  /** Llengua del contingut (la interfície sempre és en català). */
  lang: "ca" | "es";
}
