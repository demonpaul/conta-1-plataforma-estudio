"use client";

import { useState } from "react";
import { TestExamSession } from "@/components/test-exam-session";
import { est } from "@/lib/content/est";
import { PAST_EXAMS } from "@/lib/content/est/passats";
import { pastExamSpec } from "@/lib/content/est/temes";

export function PastExams() {
  const [id, setId] = useState<string | null>(null);
  const exam = PAST_EXAMS.find((e) => e.id === id);
  const spec = id ? pastExamSpec(id) : null;

  if (!exam || !spec)
    return (
      <ul className="grid gap-4 sm:grid-cols-3">
        {PAST_EXAMS.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => setId(e.id)}
              className="card card-hover flex h-full w-full flex-col p-5 text-left"
            >
              <span className="display text-2xl" lang="es">
                {e.title}
              </span>
              <span className="mt-2 text-sm text-muted">{e.templates.length} preguntes</span>
              <span className="mt-auto pt-6 text-sm font-medium">Obre&apos;l →</span>
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      <h2 className="display mb-4 text-2xl" lang="es">
        {exam.title}
      </h2>
      <TestExamSession key={exam.id} content={est} spec={spec} past={exam.id} />
      <button type="button" onClick={() => setId(null)} className="mt-8 btn btn-ghost">
        ← Tots els exàmens
      </button>
    </div>
  );
}
