"use client";

import { StudySession } from "@/components/study-session";
import { c1 } from "@/lib/content/c1";

/** Sessió d'estudi amb el banc de Comptabilitat I. */
export function Study(props: { mode?: "estudi" | "falladas"; templateIds?: readonly string[] }) {
  return <StudySession content={c1} {...props} />;
}
