import type { NoteSection } from "../notes";
import data from "./teoria.json";

export const APUNTES = data as unknown as readonly NoteSection[];
