"use client";

import { useCallback, useEffect, useState } from "react";
import { saveTestExam } from "@/lib/actions/save";
import type { SubjectContent } from "@/lib/content/subject-content";
import { type Question, createRng } from "@/lib/engine";
import {
  type TestExamResult,
  type TestExamSpec,
  buildTestExam,
  examDistribution,
  gradeTestExam,
} from "@/lib/exam/test-exam";
import { EntryView } from "./entry-view";
import { FigureView } from "./figure-view";
import { SaveStatus } from "./save-status";
import { newSeed, useElapsed } from "./session-utils";
import { Explanation } from "./study-session";

const LETTERS = ["A", "B", "C", "D"] as const;
const num = (x: number) => x.toFixed(2).replace(".", ",");
const short = (x: number) => String(x).replace(".", ",");

type Answers = Array<number | null>;

export function TestExamSession({
  content,
  spec,
  past,
}: {
  content: SubjectContent;
  spec: TestExamSpec;
  /** Identificador de l'examen d'un altre any, si no és un simulacre. */
  past?: string;
}) {
  const dist = examDistribution(content.bank, spec);
  const [exam, setExam] = useState<Question[] | null>(null);
  const [meta, setMeta] = useState({ seed: 0, startedAt: "" });
  const [answers, setAnswers] = useState<Answers>([]);
  const [result, setResult] = useState<TestExamResult | null>(null);
  const size = Object.values(dist).reduce((a, b) => a + b, 0);

  const start = () => {
    const seed = newSeed();
    const questions = buildTestExam(content, spec, createRng(seed));
    setMeta({ seed, startedAt: new Date().toISOString() });
    setExam(questions);
    setAnswers(questions.map(() => null));
    setResult(null);
    window.scrollTo({ top: 0 });
  };

  // Avisa abans de sortir amb l'examen a mitges.
  useEffect(() => {
    if (!exam || result) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [exam, result]);

  if (!exam) {
    return (
      <div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            [
              `${size} preguntes`,
              spec.fixed
                ? "Amb 4 opcions, les mateixes i en l'ordre de l'examen"
                : "Tipus test, amb 4 opcions, de tot el temari i barrejades",
            ],
            ["Nota sobre 10", `Encert +1, error −${short(spec.penalty)} i en blanc 0`],
            ["Correcció al final", "La veuràs quan el lliuris, amb el perquè de cada resposta"],
          ].map(([t, d]) => (
            <li key={t} className="card p-4">
              <h2 className="font-semibold">{t}</h2>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ul>
        <button type="button" onClick={start} className="mt-6 btn btn-primary">
          Comença l&apos;examen
        </button>
        <h2 className="mt-10 font-semibold">Quant pesa cada tema</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {content.temes.map((t) => {
            const n = dist[t.n] ?? 0;
            const max = Math.max(...Object.values(dist));
            return (
              <li key={t.n} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                <span lang={content.lang}>
                  {t.n}. {t.title}
                </span>
                <span className="tabular-nums text-muted">{n}</span>
                <span
                  className="col-span-2 h-1.5 overflow-hidden rounded-full bg-surface"
                  aria-hidden
                >
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: `${(n / max) * 100}%` }}
                  />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (result)
    return (
      <Review
        exam={exam}
        answers={answers}
        result={result}
        meta={meta}
        content={content}
        spec={spec}
        past={past}
        onRestart={start}
      />
    );

  return (
    <InProgress
      key={meta.seed}
      exam={exam}
      answers={answers}
      content={content}
      setAnswer={(i, v) => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))}
      onSubmit={() => {
        setResult(gradeTestExam(exam, answers, spec.penalty));
        window.scrollTo({ top: 0 });
      }}
    />
  );
}

function InProgress({
  exam,
  answers,
  content,
  setAnswer,
  onSubmit,
}: {
  exam: Question[];
  answers: Answers;
  content: SubjectContent;
  setAnswer: (i: number, v: number | null) => void;
  onSubmit: () => void;
}) {
  const [i, setI] = useState(0);
  const elapsed = useElapsed(true);
  const done = answers.filter((a) => a !== null).length;
  const q = exam[i];

  const submit = () => {
    const pending = exam.length - done;
    if (
      pending > 0 &&
      !window.confirm(`Tens ${pending} preguntes en blanc. Vols lliurar igualment?`)
    )
      return;
    onSubmit();
  };

  if (!q) return null;
  return (
    <div>
      <div className="sticky top-14 z-10 -mx-4 flex items-center gap-3 border-b border-line bg-background/95 px-4 py-3 text-sm backdrop-blur">
        <span className="tabular-nums">
          {done}/{exam.length} respostes
        </span>
        <span className="ml-auto font-mono tabular-nums text-muted" aria-label="Temps">
          {elapsed}
        </span>
        <button type="button" onClick={submit} className="btn btn-primary !px-3 !py-1.5">
          Lliura
        </button>
      </div>

      <nav
        aria-label="Preguntes"
        className="mt-4 grid grid-cols-10 gap-1 sm:grid-cols-[repeat(20,minmax(0,1fr))]"
      >
        {exam.map((_, k) => (
          <button
            key={k}
            type="button"
            onClick={() => setI(k)}
            aria-current={k === i}
            aria-label={`Pregunta ${k + 1}${answers[k] !== null ? ", resposta" : ""}`}
            className={`h-8 rounded-md text-xs tabular-nums ${
              k === i
                ? "bg-foreground text-background"
                : answers[k] !== null
                  ? "bg-accent text-accent-ink"
                  : "border border-line"
            }`}
          >
            {k + 1}
          </button>
        ))}
      </nav>

      <p className="mt-6 text-sm text-muted">
        Pregunta {i + 1} de {exam.length}
      </p>
      <section className="mt-1" lang={content.lang}>
        {q.context && <p className="text-muted">{q.context}</p>}
        {q.figure && <FigureView figure={q.figure} />}
        <h2 className="mt-1 text-lg font-semibold leading-snug" data-testid="enunciat">
          {q.prompt}
        </h2>
        <ol className="mt-4 space-y-2" aria-label="Opcions">
          {q.options.map((o, k) => {
            const chosen = answers[i] === k;
            return (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => setAnswer(i, chosen ? null : k)}
                  aria-pressed={chosen}
                  className={`flex w-full gap-3 rounded-xl border p-3 text-left transition ${
                    chosen
                      ? "border-foreground bg-surface ring-1 ring-foreground"
                      : "border-line hover:border-foreground"
                  }`}
                >
                  <span className="mt-0.5 font-semibold">{LETTERS[k]}</span>
                  <span className="min-w-0 flex-1 overflow-x-auto">
                    {typeof o.value === "string" ? (
                      o.value
                    ) : (
                      <EntryView value={o.value} catalog={content.catalog} />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <p className="mt-3 text-xs text-muted">
        Torna a tocar l&apos;opció triada per deixar la pregunta en blanc.
      </p>
      <div className="mt-4 flex justify-between">
        <button
          type="button"
          disabled={i === 0}
          onClick={() => setI(i - 1)}
          className="btn btn-ghost"
        >
          Anterior
        </button>
        {i < exam.length - 1 ? (
          <button type="button" onClick={() => setI(i + 1)} className="btn btn-primary">
            Següent
          </button>
        ) : (
          <button type="button" onClick={submit} className="btn btn-primary">
            Lliura l&apos;examen
          </button>
        )}
      </div>
    </div>
  );
}

type Filter = "errors" | "blanc" | "totes";

function Review({
  exam,
  answers,
  result: r,
  meta,
  content,
  spec,
  past,
  onRestart,
}: {
  exam: Question[];
  answers: Answers;
  result: TestExamResult;
  meta: { seed: number; startedAt: string };
  content: SubjectContent;
  spec: TestExamSpec;
  past?: string;
  onRestart: () => void;
}) {
  const [filter, setFilter] = useState<Filter>(r.wrong > 0 ? "errors" : "totes");
  const save = useCallback(
    () => saveTestExam({ subject: content.id, past, ...meta, answers }),
    [content.id, past, meta, answers],
  );
  const shown = exam
    .map((q, i) => ({ q, i, chosen: answers[i] ?? null }))
    .filter(({ q, chosen }) =>
      filter === "totes"
        ? true
        : filter === "blanc"
          ? chosen === null
          : chosen !== null && chosen !== q.correctIndex,
    );

  return (
    <section data-testid="resultat">
      <SaveStatus save={save} />
      <p className="mt-2 text-sm text-muted">Nota de l&apos;examen</p>
      <p className="mt-1 text-6xl font-semibold tracking-tight tabular-nums">{num(r.grade)}</p>
      <p className="mt-2 text-sm text-muted tabular-nums">
        {r.correct} encerts − {r.wrong} errors × {short(spec.penalty)}, sobre {exam.length}{" "}
        preguntes
      </p>
      <ul className="mt-6 grid grid-cols-3 gap-3 text-center">
        {(
          [
            ["Encerts", r.correct, "text-ok"],
            ["Errors", r.wrong, "text-bad"],
            ["En blanc", r.blank, "text-muted"],
          ] as const
        ).map(([t, n, tone]) => (
          <li key={t} className="card p-4">
            <p className={`text-3xl font-semibold tabular-nums ${tone}`}>{n}</p>
            <span className="text-xs text-muted">{t}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-lg font-semibold">Per temes</h2>
      <ul className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
        {content.temes.map((t) => {
          const s = r.byTema.get(t.n);
          if (!s) return null;
          const total = s.correct + s.wrong + s.blank;
          return (
            <li key={t.n} className="flex justify-between gap-4 p-3">
              <span lang={content.lang}>
                {t.n}. {t.title}
              </span>
              <span
                className={`tabular-nums ${s.correct === total ? "text-ok" : s.correct / total < 0.5 ? "text-bad" : "text-muted"}`}
              >
                {s.correct}/{total}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 flex flex-wrap items-center gap-2">
        <h2 className="mr-2 text-lg font-semibold">Correcció</h2>
        {(
          [
            ["errors", `Errors (${r.wrong})`],
            ["blanc", `En blanc (${r.blank})`],
            ["totes", `Totes (${exam.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            aria-pressed={filter === k}
            onClick={() => setFilter(k)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              filter === k
                ? "bg-foreground text-background"
                : "border border-line hover:border-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="mt-4 text-sm text-muted">No n&apos;hi ha cap.</p>}
      <ul className="mt-4 space-y-3">
        {shown.map(({ q, i, chosen }) => {
          const right = q.options[q.correctIndex];
          const mine = chosen === null ? undefined : q.options[chosen];
          return (
            <li key={q.id} lang={content.lang} className="card p-4 text-sm">
              <p className="text-xs text-muted" lang="ca">
                Pregunta {i + 1} · Tema {q.tema}
              </p>
              {q.context && <p className="mt-1 text-muted">{q.context}</p>}
              {q.figure && <FigureView figure={q.figure} />}
              <p className="mt-1 font-medium">{q.prompt}</p>
              {right && (
                <div className="mt-2 overflow-x-auto rounded-lg bg-ok-bg p-2">
                  {typeof right.value === "string" ? (
                    right.value
                  ) : (
                    <EntryView value={right.value} catalog={content.catalog} />
                  )}
                </div>
              )}
              {right && <p className="mt-2">{right.why}</p>}
              {mine && !mine.correct && (
                <div className="mt-2 rounded-lg bg-bad-bg p-2">
                  <p className="text-xs font-semibold text-bad" lang="ca">
                    La teva resposta
                  </p>
                  <div className="overflow-x-auto">
                    {typeof mine.value === "string" ? (
                      mine.value
                    ) : (
                      <EntryView value={mine.value} catalog={content.catalog} />
                    )}
                  </div>
                  <p className="mt-1 text-bad">{mine.why}</p>
                </div>
              )}
              <Explanation question={q} />
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onRestart} className="mt-10 btn btn-primary">
        {past ? "Torna a fer l'examen" : "Fes un altre examen"}
      </button>
    </section>
  );
}
