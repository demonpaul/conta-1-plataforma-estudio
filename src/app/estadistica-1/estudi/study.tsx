"use client";

import { StudySession } from "@/components/study-session";
import { est } from "@/lib/content/est";

/** Sessió d'estudi amb el banc de Estadística I. */
export function Study(props: { mode?: "estudi" | "falladas"; templateIds?: readonly string[] }) {
  return <StudySession content={est} {...props} />;
}
