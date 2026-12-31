"use client";

import { StudySession } from "@/components/study-session";
import { c2 } from "@/lib/content/c2";

/** Sessió d'estudi amb el banc de Comptabilitat II. */
export function Study(props: { mode?: "estudi" | "falladas"; templateIds?: readonly string[] }) {
  return <StudySession content={c2} {...props} />;
}
