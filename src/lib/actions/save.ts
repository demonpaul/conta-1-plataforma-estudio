"use server";

import { z } from "zod";
import { ACCOUNTS, catalog } from "@/lib/content/accounts";
import { bank } from "@/lib/content/bank";
import { EXAM_SPEC as C2_EXAM } from "@/lib/content/c2/temes";
import { EXAM_SPEC as EST_EXAM, pastExamSpec } from "@/lib/content/est/temes";
import { CONTENT } from "@/lib/content/registry";
import { TEMES } from "@/lib/content/temes";
import { createSupabaseServer as createSupabaseServerRaw } from "@/lib/db/server";
import { tryReadSupabaseEnv } from "@/lib/db/env";
import { ACCOUNT_CLASSES, type Question, createRng } from "@/lib/engine";
import { buildExam, gradeExam } from "@/lib/exam/exam";
import { type TestExamSpec, buildTestExam, gradeTestExam } from "@/lib/exam/test-exam";
import { PYG_QUESTIONS } from "@/lib/exam/pyg";
import { nextProgress } from "@/lib/progress";
import { SUBJECT_IDS, type SubjectId } from "@/lib/subjects";

async function createSupabaseServer() {
  if (!tryReadSupabaseEnv()) throw new Error("no-config");
  return createSupabaseServerRaw();
}

export type SaveResult =
  { saved: true } | { saved: false; reason: "no-session" | "invalid" | "error" };

const questionId = z.string().regex(/^[a-z0-9_]{1,80}#\d{1,10}$/);
const iso = z.iso.datetime();

/** Desa respostes d'assentaments: el servidor regenera cada pregunta per saber si és correcta. */
async function persistAnswers(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  userId: string,
  attemptId: string,
  answers: Array<{ question: Question; chosen: number | null }>,
) {
  if (answers.length === 0) return null;
  const { error: e1 } = await supabase.from("attempt_answers").insert(
    answers.map(({ question, chosen }) => ({
      attempt_id: attemptId,
      user_id: userId,
      template_id: question.templateId,
      seed: question.seed,
      tema: question.tema,
      chosen,
      is_correct: chosen === null ? null : chosen === question.correctIndex,
    })),
  );
  if (e1) return e1;

  const { data: profile } = await supabase
    .from("profiles")
    .select("mastery_streak")
    .eq("id", userId)
    .maybeSingle();
  const need = profile?.mastery_streak ?? 3;
  const keys = [...new Set(answers.map((a) => a.question.templateId))];
  const { data: existing, error: e2 } = await supabase
    .from("question_progress")
    .select("question_key, fails, streak, mastered")
    .eq("user_id", userId)
    .in("question_key", keys);
  if (e2) return e2;

  const state = new Map(existing?.map((r) => [r.question_key, r]));
  const tema = new Map<string, number>();
  for (const { question, chosen } of answers) {
    if (chosen === null) continue;
    const prev = state.get(question.templateId);
    const next = nextProgress(prev, chosen === question.correctIndex, need);
    state.set(question.templateId, { question_key: question.templateId, ...next });
    tema.set(question.templateId, question.tema);
  }
  const rows = [...tema.keys()].map((k) => {
    const s = state.get(k)!;
    return {
      user_id: userId,
      question_key: k,
      tema: tema.get(k)!,
      fails: s.fails,
      streak: s.streak,
      mastered: s.mastered,
    };
  });
  if (rows.length === 0) return null;
  const { error: e3 } = await supabase
    .from("question_progress")
    .upsert(rows, { onConflict: "user_id,question_key" });
  return e3;
}

// ───────────── Sessió d'estudi o de fallades ─────────────

const studySchema = z.object({
  subject: z.enum(SUBJECT_IDS),
  mode: z.enum(["estudi", "falladas"]),
  startedAt: iso,
  answers: z
    .array(z.object({ id: questionId, chosen: z.number().int().min(0).max(3) }))
    .min(1)
    .max(60),
});

export async function saveStudySession(input: z.input<typeof studySchema>): Promise<SaveResult> {
  const parsed = studySchema.safeParse(input);
  if (!parsed.success) return { saved: false, reason: "invalid" };
  const supabase = await createSupabaseServer().catch(() => null);
  if (!supabase) return { saved: false, reason: "no-session" };
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { saved: false, reason: "no-session" };

  const subjectBank = CONTENT[parsed.data.subject].bank;
  const answers = parsed.data.answers
    .map((a) => ({ question: subjectBank.question(a.id), chosen: a.chosen }))
    .filter((a): a is { question: Question; chosen: number } => a.question !== null);
  if (answers.length === 0) return { saved: false, reason: "invalid" };
  const correct = answers.filter((a) => a.chosen === a.question.correctIndex).length;
  const temes = new Set(answers.map((a) => a.question.tema));
  const now = new Date();
  const started = new Date(parsed.data.startedAt);

  const { data: attempt, error } = await supabase
    .from("attempts")
    .insert({
      user_id: userId,
      mode: parsed.data.mode,
      tema: temes.size === 1 ? [...temes][0]! : null,
      started_at: started <= now ? started.toISOString() : now.toISOString(),
      finished_at: now.toISOString(),
      duration_s: Math.max(0, Math.round((now.getTime() - started.getTime()) / 1000)),
      total: answers.length,
      correct,
      wrong: answers.length - correct,
      blank: 0,
      score: Math.round((correct / answers.length) * 1000) / 100,
    })
    .select("id")
    .single();
  if (error || !attempt) return { saved: false, reason: "error" };
  const e = await persistAnswers(supabase, userId, attempt.id, answers);
  return e ? { saved: false, reason: "error" } : { saved: true };
}

// ───────────── Ronda de classificació ─────────────

const classSchema = z.object({
  startedAt: iso,
  answers: z
    .array(
      z.object({
        code: z.string().regex(/^\d{2,5}$/),
        chosen: z.enum(ACCOUNT_CLASSES as [string, ...string[]]),
      }),
    )
    .min(1)
    .max(ACCOUNTS.length),
});

export async function saveClassificationRun(
  input: z.input<typeof classSchema>,
): Promise<SaveResult> {
  const parsed = classSchema.safeParse(input);
  if (!parsed.success) return { saved: false, reason: "invalid" };
  const supabase = await createSupabaseServer().catch(() => null);
  if (!supabase) return { saved: false, reason: "no-session" };
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { saved: false, reason: "no-session" };

  const valid = parsed.data.answers.filter((a) => catalog.has(a.code));
  const correct = valid.filter((a) => catalog.get(a.code)?.cls === a.chosen).length;
  const now = new Date();
  const started = new Date(parsed.data.startedAt);
  const { error } = await supabase.from("classification_runs").insert({
    user_id: userId,
    started_at: started <= now ? started.toISOString() : now.toISOString(),
    finished_at: now.toISOString(),
    total: valid.length,
    correct,
  });
  return error ? { saved: false, reason: "error" } : { saved: true };
}

// ───────────── Examen ─────────────

const examSchema = z.object({
  seed: z.number().int().min(0).max(0xffffffff),
  startedAt: iso,
  entries: z.array(z.number().int().min(0).max(3).nullable()).max(60),
  classification: z.array(z.enum(ACCOUNT_CLASSES as [string, ...string[]]).nullable()).max(60),
  pyg: z.record(z.string(), z.number().finite().nullable()),
});

export async function saveExam(
  input: z.input<typeof examSchema>,
): Promise<SaveResult & { grade?: number }> {
  const parsed = examSchema.safeParse(input);
  if (!parsed.success) return { saved: false, reason: "invalid" };
  const supabase = await createSupabaseServer().catch(() => null);
  if (!supabase) return { saved: false, reason: "no-session" };
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { saved: false, reason: "no-session" };

  // El servidor reconstrueix l'examen a partir de la llavor i el corregeix ell mateix.
  const exam = buildExam(
    bank,
    ACCOUNTS,
    TEMES.map((t) => t.n),
    createRng(parsed.data.seed),
  );
  const pyg = Object.fromEntries(
    PYG_QUESTIONS.map(({ key }) => [key, parsed.data.pyg[key] ?? null]),
  );
  const answers = {
    entries: parsed.data.entries,
    classification: parsed.data.classification as Array<(typeof ACCOUNT_CLASSES)[number] | null>,
    pyg,
  };
  const r = gradeExam(exam, answers);
  const total = r.entries.total + r.classification.total + r.pyg.total;
  const correct = r.entries.correct + r.classification.correct + r.pyg.correct;
  const answered =
    answers.entries.filter((x) => x !== null && x !== undefined).length +
    answers.classification.filter(Boolean).length +
    PYG_QUESTIONS.filter(({ key }) => typeof pyg[key] === "number").length;
  const now = new Date();
  const started = new Date(parsed.data.startedAt);

  const { data: attempt, error } = await supabase
    .from("attempts")
    .insert({
      user_id: userId,
      mode: "examen",
      started_at: started <= now ? started.toISOString() : now.toISOString(),
      finished_at: now.toISOString(),
      duration_s: Math.max(0, Math.round((now.getTime() - started.getTime()) / 1000)),
      total,
      correct,
      wrong: answered - correct,
      blank: total - answered,
      score: r.grade,
    })
    .select("id")
    .single();
  if (error || !attempt) return { saved: false, reason: "error" };

  const e = await persistAnswers(
    supabase,
    userId,
    attempt.id,
    exam.entries.map((q, i) => ({ question: q, chosen: answers.entries[i] ?? null })),
  );
  if (e) return { saved: false, reason: "error" };
  await supabase.from("classification_runs").insert({
    user_id: userId,
    started_at: started <= now ? started.toISOString() : now.toISOString(),
    finished_at: now.toISOString(),
    total: r.classification.total,
    correct: r.classification.correct,
  });
  return { saved: true, grade: r.grade };
}

// ───────────── Examen tipus test ─────────────

/** Assignatures amb examen tipus test i el seu repartiment. */
const TEST_EXAMS: Partial<Record<SubjectId, TestExamSpec>> = {
  c2: C2_EXAM,
  est: EST_EXAM,
};

const testExamSchema = z.object({
  subject: z.enum(SUBJECT_IDS),
  /** Examen d'un altre any (només Estadística I); si no hi és, és un simulacre. */
  past: z
    .string()
    .regex(/^[a-z0-9]{1,20}$/)
    .optional(),
  seed: z.number().int().min(0).max(0xffffffff),
  startedAt: iso,
  answers: z.array(z.number().int().min(0).max(3).nullable()).max(100),
});

export async function saveTestExam(
  input: z.input<typeof testExamSchema>,
): Promise<SaveResult & { grade?: number }> {
  const parsed = testExamSchema.safeParse(input);
  if (!parsed.success) return { saved: false, reason: "invalid" };
  const { subject, past } = parsed.data;
  const spec = past ? (subject === "est" ? pastExamSpec(past) : null) : TEST_EXAMS[subject];
  if (!spec) return { saved: false, reason: "invalid" };
  const supabase = await createSupabaseServer().catch(() => null);
  if (!supabase) return { saved: false, reason: "no-session" };
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { saved: false, reason: "no-session" };

  // Com a la resta d'exàmens: el servidor el reconstrueix amb la llavor i el corregeix ell.
  const exam = buildTestExam(CONTENT[subject], spec, createRng(parsed.data.seed));
  const r = gradeTestExam(exam, parsed.data.answers, spec.penalty);
  const now = new Date();
  const started = new Date(parsed.data.startedAt);
  const { data: attempt, error } = await supabase
    .from("attempts")
    .insert({
      user_id: userId,
      mode: "examen",
      started_at: started <= now ? started.toISOString() : now.toISOString(),
      finished_at: now.toISOString(),
      duration_s: Math.max(0, Math.round((now.getTime() - started.getTime()) / 1000)),
      total: exam.length,
      correct: r.correct,
      wrong: r.wrong,
      blank: r.blank,
      score: r.grade,
    })
    .select("id")
    .single();
  if (error || !attempt) return { saved: false, reason: "error" };
  const e = await persistAnswers(
    supabase,
    userId,
    attempt.id,
    exam.map((q, i) => ({ question: q, chosen: parsed.data.answers[i] ?? null })),
  );
  return e ? { saved: false, reason: "error" } : { saved: true, grade: r.grade };
}
