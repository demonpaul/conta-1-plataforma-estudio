"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EntryView } from "@/components/entry-view";
import { SaveStatus } from "@/components/save-status";
import { saveExam } from "@/lib/actions/save";
import { ACCOUNTS, CLASS_LABEL, catalog } from "@/lib/content/accounts";
import { bank } from "@/lib/content/bank";
import { TEMES } from "@/lib/content/temes";
import { ACCOUNT_CLASSES, type AccountClass, createRng, formatAmount } from "@/lib/engine";
import {
  EXAM_SIZES,
  EXAM_WEIGHTS,
  type Exam,
  type ExamAnswers,
  type ExamResult,
  buildExam,
  gradeExam,
} from "@/lib/exam/exam";
import { PYG_QUESTIONS, type PygKey, parseAmountInput } from "@/lib/exam/pyg";

const LETTERS = ["A", "B", "C", "D"] as const;
type Part = "entries" | "classification" | "pyg";

function newSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] ?? 1;
}

const pct = (x: number) => `${Math.round(x * 100)} %`;
const nameOf = (code: string) => catalog.get(code)?.name ?? code;

function useElapsed(running: boolean) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);
  const s = Math.floor((now - start) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function ExamSession() {
  const [exam, setExam] = useState<Exam | null>(null);
  const [meta, setMeta] = useState({ seed: 0, startedAt: "" });
  const [answers, setAnswers] = useState<ExamAnswers>({ entries: [], classification: [], pyg: {} });
  const [raw, setRaw] = useState<Partial<Record<PygKey, string>>>({});
  const [result, setResult] = useState<ExamResult | null>(null);

  const start = () => {
    const seed = newSeed();
    setMeta({ seed, startedAt: new Date().toISOString() });
    setExam(
      buildExam(
        bank,
        ACCOUNTS,
        TEMES.map((t) => t.n),
        createRng(seed),
      ),
    );
    setAnswers({ entries: [], classification: [], pyg: {} });
    setRaw({});
    setResult(null);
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
              "Assentaments",
              `${EXAM_SIZES.entries} preguntes de 4 opcions de tot el temari`,
              EXAM_WEIGHTS.entries,
            ],
            [
              "Classificació",
              `${EXAM_SIZES.classification} comptes: A, P, PN, I o G`,
              EXAM_WEIGHTS.classification,
            ],
            ["PyG i balanç", "Un balanç de comprovació i 6 imports a calcular", EXAM_WEIGHTS.pyg],
          ].map(([t, d, w]) => (
            <li key={t as string} className="rounded-xl border border-line p-4">
              <span className="text-xs font-medium text-muted">{pct(w as number)} de la nota</span>
              <h2 className="mt-1 font-semibold">{t}</h2>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          No veuràs la correcció fins que el lliuris. Pots anar i tornar entre parts.
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-6 rounded-lg bg-foreground px-5 py-2.5 font-medium text-background"
        >
          Comença l&apos;examen
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <ExamReview exam={exam} answers={answers} result={result} onRestart={start} meta={meta} />
    );
  }

  return (
    <ExamInProgress
      exam={exam}
      answers={answers}
      setAnswers={setAnswers}
      raw={raw}
      setRaw={setRaw}
      onSubmit={() => setResult(gradeExam(exam, answers))}
    />
  );
}

function ExamInProgress({
  exam,
  answers,
  setAnswers,
  raw,
  setRaw,
  onSubmit,
}: {
  exam: Exam;
  answers: ExamAnswers;
  setAnswers: React.Dispatch<React.SetStateAction<ExamAnswers>>;
  raw: Partial<Record<PygKey, string>>;
  setRaw: React.Dispatch<React.SetStateAction<Partial<Record<PygKey, string>>>>;
  onSubmit: () => void;
}) {
  const [tab, setTab] = useState<Part>("entries");
  const [qi, setQi] = useState(0);
  const elapsed = useElapsed(true);

  const done = {
    entries: answers.entries.filter((x) => x !== null && x !== undefined).length,
    classification: answers.classification.filter(Boolean).length,
    pyg: PYG_QUESTIONS.filter(({ key }) => typeof answers.pyg[key] === "number").length,
  };
  const totals = {
    entries: exam.entries.length,
    classification: exam.classification.length,
    pyg: PYG_QUESTIONS.length,
  };
  const pending =
    totals.entries +
    totals.classification +
    totals.pyg -
    done.entries -
    done.classification -
    done.pyg;

  const submit = () => {
    if (
      pending > 0 &&
      !window.confirm(`Tens ${pending} preguntes sense respondre. Vols lliurar igualment?`)
    )
      return;
    onSubmit();
  };

  const setEntry = (i: number, v: number) =>
    setAnswers((a) => {
      const entries = [...a.entries];
      entries[i] = v;
      return { ...a, entries };
    });
  const setClass = (i: number, v: AccountClass) =>
    setAnswers((a) => {
      const classification = [...a.classification];
      classification[i] = v;
      return { ...a, classification };
    });
  const setPyg = (key: PygKey, text: string) => {
    setRaw((r) => ({ ...r, [key]: text }));
    setAnswers((a) => ({ ...a, pyg: { ...a.pyg, [key]: parseAmountInput(text) } }));
  };

  const q = exam.entries[qi];

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Parts de l'examen" className="flex flex-wrap gap-1">
            {(
              [
                ["entries", "1. Assentaments"],
                ["classification", "2. Classificació"],
                ["pyg", "3. PyG i balanç"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                role="tab"
                type="button"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`rounded-lg px-3 py-1.5 text-sm ${
                  tab === k
                    ? "bg-foreground text-background"
                    : "border border-line hover:border-foreground"
                }`}
              >
                {label}{" "}
                <span className="tabular-nums opacity-70">
                  {done[k]}/{totals[k]}
                </span>
              </button>
            ))}
          </div>
          <span className="ml-auto font-mono text-sm tabular-nums text-muted" aria-label="Temps">
            {elapsed}
          </span>
          <button
            type="button"
            onClick={submit}
            className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink"
          >
            Lliura
          </button>
        </div>
      </div>

      {tab === "entries" && q && (
        <section className="mt-6" aria-label="Assentaments">
          <nav aria-label="Preguntes" className="flex flex-wrap gap-1">
            {exam.entries.map((_, i) => {
              const answered = typeof answers.entries[i] === "number";
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQi(i)}
                  aria-current={i === qi}
                  className={`h-8 w-8 rounded-md text-xs tabular-nums ${
                    i === qi
                      ? "bg-foreground text-background"
                      : answered
                        ? "bg-surface"
                        : "border border-line"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </nav>
          <p className="mt-6 text-sm text-muted">
            Pregunta {qi + 1} de {exam.entries.length}
          </p>
          {q.context && <p className="mt-1 text-muted">{q.context}</p>}
          <h2 className="mt-1 text-lg font-semibold leading-snug" data-testid="enunciat">
            {q.prompt}
          </h2>
          <ol className="mt-4 space-y-2" aria-label="Opcions">
            {q.options.map((o, i) => {
              const chosen = answers.entries[qi] === i;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setEntry(qi, i)}
                    aria-pressed={chosen}
                    className={`flex w-full gap-3 rounded-xl border p-3 text-left transition ${
                      chosen
                        ? "border-2 border-foreground bg-surface"
                        : "border-line hover:border-foreground"
                    }`}
                  >
                    <span className="mt-0.5 font-semibold">{LETTERS[i]}</span>
                    <span className="min-w-0 flex-1 overflow-x-auto">
                      {typeof o.value === "string" ? o.value : <EntryView value={o.value} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex justify-between">
            <button
              type="button"
              disabled={qi === 0}
              onClick={() => setQi(qi - 1)}
              className="rounded-lg border border-line px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Anterior
            </button>
            {qi < exam.entries.length - 1 ? (
              <button
                type="button"
                onClick={() => setQi(qi + 1)}
                className="rounded-lg bg-foreground px-3 py-1.5 text-sm text-background"
              >
                Següent
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTab("classification")}
                className="rounded-lg bg-foreground px-3 py-1.5 text-sm text-background"
              >
                Vés a la classificació
              </button>
            )}
          </div>
        </section>
      )}

      {tab === "classification" && (
        <section className="mt-6" aria-label="Classificació">
          <ol className="divide-y divide-line rounded-xl border border-line">
            {exam.classification.map((acc, i) => (
              <li key={acc.code} className="flex flex-wrap items-center gap-2 p-3">
                <span className="min-w-0 flex-1 text-sm">
                  <span className="text-muted tabular-nums">{i + 1}. </span>
                  {acc.name} <span className="font-mono text-muted">({acc.code})</span>
                </span>
                <span
                  className="flex gap-1"
                  role="group"
                  aria-label={`Classificació de ${acc.name}`}
                >
                  {ACCOUNT_CLASSES.map((cls) => {
                    const on = answers.classification[i] === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setClass(i, cls)}
                        aria-pressed={on}
                        title={CLASS_LABEL[cls]}
                        className={`h-8 min-w-9 rounded-md px-1.5 text-xs font-semibold ${
                          on
                            ? "bg-foreground text-background"
                            : "border border-line hover:border-foreground"
                        }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setTab("pyg")}
              className="rounded-lg bg-foreground px-3 py-1.5 text-sm text-background"
            >
              Vés a la PyG i el balanç
            </button>
          </div>
        </section>
      )}

      {tab === "pyg" && (
        <section className="mt-6" aria-label="PyG i balanç">
          <p className="text-sm text-muted">
            Saldos al tancament, abans de regularitzar. Les existències finals ja estan
            comptabilitzades.
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-surface text-left">
                <tr>
                  <th className="p-2 font-medium">Compte</th>
                  <th className="p-2 text-right font-medium">Deure</th>
                  <th className="p-2 text-right font-medium">Haver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[...exam.pyg.saldos]
                  .sort((a, b) => a.code.localeCompare(b.code))
                  .map((s) => (
                    <tr key={s.code}>
                      <td className="p-2">
                        <span className="font-mono text-muted">{s.code}</span> {nameOf(s.code)}
                      </td>
                      <td className="p-2 text-right font-mono tabular-nums">
                        {s.side === "D" ? formatAmount(s.amount) : ""}
                      </td>
                      <td className="p-2 text-right font-mono tabular-nums">
                        {s.side === "H" ? formatAmount(s.amount) : ""}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PYG_QUESTIONS.map(({ key, label, hint }) => {
              const text = raw[key] ?? "";
              const invalid = text.trim() !== "" && answers.pyg[key] === null;
              return (
                <div key={key}>
                  <label htmlFor={`pyg-${key}`} className="text-sm font-medium">
                    {label}
                  </label>
                  <input
                    id={`pyg-${key}`}
                    inputMode="decimal"
                    value={text}
                    onChange={(e) => setPyg(key, e.target.value)}
                    placeholder="p. ex. 12.345,67"
                    aria-invalid={invalid}
                    aria-describedby={`h-${key}`}
                    className={`mt-1 w-full rounded-lg border bg-background px-3 py-2 font-mono tabular-nums ${
                      invalid ? "border-bad" : "border-line"
                    }`}
                  />
                  <span id={`h-${key}`} className="mt-1 block text-xs text-muted">
                    {invalid ? "No és un import vàlid." : hint}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function ExamReview({
  exam,
  answers,
  result,
  onRestart,
  meta,
}: {
  exam: Exam;
  answers: ExamAnswers;
  result: ExamResult;
  onRestart: () => void;
  meta: { seed: number; startedAt: string };
}) {
  const save = useCallback(
    () =>
      saveExam({
        seed: meta.seed,
        startedAt: meta.startedAt,
        entries: exam.entries.map((_, i) => answers.entries[i] ?? null),
        classification: exam.classification.map((_, i) => answers.classification[i] ?? null),
        pyg: Object.fromEntries(PYG_QUESTIONS.map(({ key }) => [key, answers.pyg[key] ?? null])),
      }),
    [meta, exam, answers],
  );
  const wrongEntries = useMemo(
    () =>
      exam.entries
        .map((q, i) => ({ q, chosen: answers.entries[i] }))
        .filter((x) => x.chosen !== x.q.correctIndex),
    [exam, answers],
  );
  const wrongClass = exam.classification
    .map((acc, i) => ({ acc, chosen: answers.classification[i] }))
    .filter((x) => x.chosen !== x.acc.cls);

  return (
    <section data-testid="resultat">
      <SaveStatus save={save} />
      <p className="mt-2 text-sm text-muted">Nota de l&apos;examen</p>
      <p className="mt-1 text-6xl font-semibold tracking-tight tabular-nums">
        {result.grade.toFixed(2).replace(".", ",")}
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Assentaments", result.entries, EXAM_WEIGHTS.entries],
            ["Classificació", result.classification, EXAM_WEIGHTS.classification],
            ["PyG i balanç", result.pyg, EXAM_WEIGHTS.pyg],
          ] as const
        ).map(([t, s, w]) => (
          <li key={t} className="rounded-xl border border-line p-4">
            <span className="text-xs text-muted">{pct(w)} de la nota</span>
            <h2 className="font-semibold">{t}</h2>
            <p className="mt-1 text-2xl tabular-nums">
              {s.correct}/{s.total}{" "}
              <span className="text-base text-muted">· {s.grade.toFixed(1).replace(".", ",")}</span>
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-lg font-semibold">PyG i balanç</h2>
      <ul className="mt-2 space-y-2">
        {PYG_QUESTIONS.map(({ key, label }) => {
          const ok = result.pyg.perQuestion[key];
          const given = answers.pyg[key];
          return (
            <li key={key} className={`rounded-xl p-3 text-sm ${ok ? "bg-ok-bg" : "bg-bad-bg"}`}>
              <p className="font-medium">
                {label}: <span className="font-mono">{formatAmount(exam.pyg.answers[key])}</span>
                {!ok && (
                  <span className="text-bad">
                    {" "}
                    · has posat {typeof given === "number" ? formatAmount(given) : "res"}
                  </span>
                )}
              </p>
              <details className="mt-1">
                <summary className="cursor-pointer text-muted">Com es calcula</summary>
                <ul className="mt-1 font-mono text-xs">
                  {exam.pyg.breakdown[key].map((l) => (
                    <li key={l.code}>
                      {l.amount < 0 ? "−" : "+"} {formatAmount(Math.abs(l.amount))} {nameOf(l.code)}{" "}
                      ({l.code})
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>

      {wrongClass.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">Classificació: comptes a repassar</h2>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
            {wrongClass.map(({ acc, chosen }) => (
              <li key={acc.code} className="p-3">
                {acc.name} <span className="font-mono text-muted">({acc.code})</span>: és{" "}
                <span className="text-ok">
                  {CLASS_LABEL[acc.cls]}
                  {acc.contra ? " (en negatiu)" : ""}
                </span>
                {chosen ? (
                  <>
                    , has dit <span className="text-bad">{CLASS_LABEL[chosen]}</span>
                  </>
                ) : (
                  ", sense resposta"
                )}
                .{acc.note && <span className="text-muted"> {acc.note}</span>}
              </li>
            ))}
          </ul>
        </>
      )}

      {wrongEntries.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">Assentaments fallats</h2>
          <ul className="mt-2 space-y-3">
            {wrongEntries.map(({ q, chosen }) => {
              const right = q.options[q.correctIndex];
              const mine = typeof chosen === "number" ? q.options[chosen] : undefined;
              return (
                <li key={q.id} className="rounded-xl border border-line p-4 text-sm">
                  {q.context && <p className="text-muted">{q.context}</p>}
                  <p className="font-medium">{q.prompt}</p>
                  {right && typeof right.value !== "string" && (
                    <div className="mt-2 overflow-x-auto rounded-lg bg-ok-bg p-2">
                      <EntryView value={right.value} />
                    </div>
                  )}
                  {right && <p className="mt-2">{right.why}</p>}
                  {mine ? (
                    <p className="mt-1 text-bad">La teva: {mine.why}</p>
                  ) : (
                    <p className="mt-1 text-muted">Sense resposta.</p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <button
        type="button"
        onClick={onRestart}
        className="mt-10 rounded-lg bg-foreground px-5 py-2.5 font-medium text-background"
      >
        Fes un altre examen
      </button>
    </section>
  );
}
