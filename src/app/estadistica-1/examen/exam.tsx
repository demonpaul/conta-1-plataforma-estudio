"use client";

import { TestExamSession } from "@/components/test-exam-session";
import { est } from "@/lib/content/est";
import { EXAM_SPEC } from "@/lib/content/est/temes";

export function Exam() {
  return <TestExamSession content={est} spec={EXAM_SPEC} />;
}
