import type { SubjectContent } from "../subject-content";
import { bank, studyTemplates } from "./bank";
import { TEMES } from "./temes";

export const est: SubjectContent = {
  id: "est",
  bank,
  studyTemplates,
  temes: TEMES,
  catalog: new Map(),
  lang: "es",
};
