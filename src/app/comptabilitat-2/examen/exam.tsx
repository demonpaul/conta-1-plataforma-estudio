"use client";

import { TestExamSession } from "@/components/test-exam-session";
import { c2 } from "@/lib/content/c2";
import { EXAM_SPEC } from "@/lib/content/c2/temes";

export function Exam() {
  return <TestExamSession content={c2} spec={EXAM_SPEC} />;
}
