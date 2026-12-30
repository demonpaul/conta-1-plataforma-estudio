import data from "./teoria.json";

export interface NoteLine {
  amount: string;
  code: string;
  name: string;
}

/**
 * Blocs dels apunts. Els camps `html` surten del dossier del curs i estan filtrats en generar `teoria.json`:
 * només hi ha negreta, cursiva, llistes, taules sense atributs i fórmules en MathML.
 */
export type Block =
  | { k: "h3" | "h4" | "p"; html: string }
  | { k: "ul" | "ol"; items: string[] }
  | { k: "table"; head: string[]; rows: string[][] }
  | { k: "box"; tone: "formula" | "ojo" | "examen" | "nota"; t: string; html: string }
  | { k: "as"; t: string | null; debit: NoteLine[]; credit: NoteLine[]; note: string | null };

export interface NoteSection {
  slug: string;
  title: string;
  tema: number | null;
  part: string;
  blocks: Block[];
}

export const APUNTES = data as unknown as readonly NoteSection[];
