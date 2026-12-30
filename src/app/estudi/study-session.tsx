"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EntryView } from "@/components/entry-view";
import { SaveStatus } from "@/components/save-status";
import { saveStudySession } from "@/lib/actions/save";
import { bank, templates } from "@/lib/content/bank";
import { TEMES } from "@/lib/content/temes";
import { type Question, createRng, randInt, shuffle } from "@/lib/engine";
import { pickQuestionIds } from "@/lib/study";

const LETTERS = ["A", "B", "C", "D"] as const;
const SIZES = [10, 20, 30] as const;

function newSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] ?? 1;
}

interface Answered {
  question: Question;
  chosen: number;
}

export function StudySession({
  mode = "estudi",
  templateIds,
}: {
  mode?: "estudi" | "falladas";
  /** Si es dona, es practiquen aquests models (fallades) i no es demana tema. */
  templateIds?: readonly string[];
}) {
  const counts = useMemo(() => {
    const m = new Map<number, number>();
    for (const t of templates) m.set(t.tema, (m.get(t.tema) ?? 0) + 1);
    return m;
  }, []);
  const [selected, setSelected] = useState<number[]>([]);
  const [size, setSize] = useState<number>(10);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [startedAt, setStartedAt] = useState("");

  const toggle = (n: number) =>
    setSelected((s) =>
      s.includes(n) ? s.filter((x) => x !== n) : [...s, n].sort((a, b) => a - b),
    );

  const start = () => {
    const rng = createRng(newSeed());
    const ids = templateIds
      ? shuffle(rng, templateIds)
          .slice(0, 30)
          .map((t) => `${t}#${randInt(rng, 0, 0x7fffffff)}`)
      : pickQuestionIds(templates, selected, size, rng);
    const qs = ids.map((id) => bank.question(id)).filter((q): q is Question => q !== null);
    setQuestions(qs);
    setIndex(0);
    setAnswers([]);
    setStartedAt(new Date().toISOString());
  };

  const save = useCallback(
    () =>
      saveStudySession({
        mode,
        startedAt,
        answers: answers.map((a) => ({ id: a.question.id, chosen: a.chosen })),
      }),
    [mode, startedAt, answers],
  );

  const q = questions?.[index];
  const current = answers[index];

  const choose = useCallback(
    (i: number) => {
      if (!q || current) return;
      setAnswers((a) => [...a, { question: q, chosen: i }]);
    },
    [q, current],
  );
  const next = useCallback(() => {
    if (!questions || !current) return;
    setIndex((i) => i + 1);
  }, [questions, current]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!q) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) choose(n - 1);
      else if (e.key === "Enter" && current) {
        e.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, current, choose, next]);

  // ── Fallades: no es tria tema
  if (!questions && templateIds) {
    return (
      <div>
        <p className="text-sm">
          Tens <strong>{templateIds.length}</strong> models pendents de dominar. Cada pregunta surt
          amb xifres noves.
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-4 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Practica les fallades
        </button>
      </div>
    );
  }

  // ── Tria de temes
  if (!questions) {
    return (
      <div>
        <fieldset>
          <legend className="font-semibold">Quins temes vols practicar?</legend>
          <div className="mt-3 flex gap-2 text-sm">
            <button
              type="button"
              className="rounded-md border border-line px-2.5 py-1 hover:border-foreground"
              onClick={() => setSelected(TEMES.map((t) => t.n))}
            >
              Tots
            </button>
            <button
              type="button"
              className="rounded-md border border-line px-2.5 py-1 hover:border-foreground"
              onClick={() => setSelected([])}
            >
              Cap
            </button>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {TEMES.map((t) => {
              const on = selected.includes(t.n);
              return (
                <li key={t.n}>
                  <label
                    className={`flex h-full cursor-pointer gap-3 rounded-xl border p-3 transition ${
                      on ? "border-foreground bg-surface" : "border-line hover:border-foreground"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(t.n)}
                      className="mt-1"
                    />
                    <span>
                      <span className="font-medium">
                        {t.n}. {t.title}
                      </span>
                      <span className="block text-xs text-muted">
                        {t.covers} · {counts.get(t.n) ?? 0} models
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            Preguntes
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="rounded-md border border-line bg-background px-2 py-1"
            >
              {SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={start}
            disabled={selected.length === 0}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40"
          >
            Comença
          </button>
          {selected.length === 0 && (
            <span className="text-sm text-muted">Tria almenys un tema.</span>
          )}
        </div>
      </div>
    );
  }

  // ── Resultat
  if (index >= questions.length) {
    const ok = answers.filter((a) => a.chosen === a.question.correctIndex).length;
    const byTema = new Map<number, { total: number; ok: number }>();
    for (const a of answers) {
      const s = byTema.get(a.question.tema) ?? { total: 0, ok: 0 };
      s.total++;
      if (a.chosen === a.question.correctIndex) s.ok++;
      byTema.set(a.question.tema, s);
    }
    const wrong = answers.filter((a) => a.chosen !== a.question.correctIndex);
    return (
      <section data-testid="resultat">
        {answers.length > 0 && <SaveStatus save={save} />}
        <p className="mt-2 text-sm text-muted">Resultat</p>
        <p className="mt-1 text-5xl font-semibold tracking-tight">
          {ok}/{answers.length}
          <span className="ml-3 text-2xl text-muted">
            {answers.length ? Math.round((ok / answers.length) * 100) : 0} %
          </span>
        </p>
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line text-sm">
          {[...byTema.entries()]
            .sort(([a], [b]) => a - b)
            .map(([n, s]) => (
              <li key={n} className="flex justify-between p-3">
                <span>
                  {n}. {TEMES.find((t) => t.n === n)?.title}
                </span>
                <span className={s.ok === s.total ? "text-ok" : "text-muted"}>
                  {s.ok}/{s.total}
                </span>
              </li>
            ))}
        </ul>
        {wrong.length > 0 && (
          <>
            <h2 className="mt-8 font-semibold">Les que has fallat</h2>
            <ul className="mt-2 space-y-3">
              {wrong.map((a) => {
                const right = a.question.options[a.question.correctIndex];
                return (
                  <li key={a.question.id} className="rounded-xl border border-line p-4 text-sm">
                    {a.question.context && <p className="text-muted">{a.question.context}</p>}
                    <p className="font-medium">{a.question.prompt}</p>
                    {right && typeof right.value !== "string" && (
                      <div className="mt-2 overflow-x-auto rounded-lg bg-ok-bg p-2">
                        <EntryView value={right.value} />
                      </div>
                    )}
                    {right && <p className="mt-2">{right.why}</p>}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={start}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
          >
            {templateIds ? "Una altra ronda de fallades" : "Una altra ronda dels mateixos temes"}
          </button>
          {!templateIds && (
            <button
              type="button"
              onClick={() => setQuestions(null)}
              className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-foreground"
            >
              Canvia de temes
            </button>
          )}
        </div>
      </section>
    );
  }

  // ── Pregunta
  if (!q) return null;
  const tema = TEMES.find((t) => t.n === q.tema);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>
          Pregunta {index + 1} de {questions.length}
        </span>
        <span>
          Tema {q.tema} · {tema?.title}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
        <div
          className="h-full bg-foreground transition-all"
          style={{ width: `${(answers.length / questions.length) * 100}%` }}
        />
      </div>

      <section className="mt-6">
        {q.context && <p className="text-muted">{q.context}</p>}
        <h2 className="mt-1 text-lg font-semibold leading-snug" data-testid="enunciat">
          {q.prompt}
        </h2>
        <ol className="mt-4 space-y-2" aria-label="Opcions">
          {q.options.map((o, i) => {
            const isChosen = current?.chosen === i;
            const tone = !current
              ? "border-line hover:border-foreground"
              : o.correct
                ? "border-2 border-ok bg-ok-bg"
                : isChosen
                  ? "border-2 border-bad bg-bad-bg"
                  : "border-line opacity-60";
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => choose(i)}
                  disabled={!!current}
                  aria-pressed={isChosen}
                  className={`flex w-full gap-3 rounded-xl border p-3 text-left transition disabled:cursor-default ${tone}`}
                >
                  <span className="mt-0.5 font-semibold">{LETTERS[i]}</span>
                  <span className="min-w-0 flex-1 overflow-x-auto">
                    {typeof o.value === "string" ? o.value : <EntryView value={o.value} />}
                    {current && (o.correct || isChosen) && (
                      <span className={`mt-2 block text-sm ${o.correct ? "text-ok" : "text-bad"}`}>
                        {o.why}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div aria-live="polite">
          {current && (
            <div className="mt-4 rounded-xl bg-surface p-4 text-sm" data-testid="correccio">
              <p className="font-semibold">
                {current.chosen === q.correctIndex ? "Correcte" : "Incorrecte"}
              </p>
              {q.concept && <p className="mt-1">{q.concept}</p>}
              <button
                type="button"
                onClick={next}
                autoFocus
                className="mt-3 rounded-lg bg-foreground px-4 py-2 font-medium text-background"
              >
                {index < questions.length - 1 ? "Següent" : "Veure el resultat"}
              </button>
            </div>
          )}
        </div>
      </section>
      <p className="mt-4 text-xs text-muted">
        Drecera: tecles 1 a 4 per respondre i Retorn per continuar.
      </p>
    </div>
  );
}
