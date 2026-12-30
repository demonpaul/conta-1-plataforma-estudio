"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  type ClassificationAnswer,
  type ClassificationItem,
  buildRound,
  classLabel,
  grade,
  summarize,
} from "@/lib/classification";
import { SaveStatus } from "@/components/save-status";
import { saveClassificationRun } from "@/lib/actions/save";
import { ACCOUNT_CLASSES, type Account, type AccountClass, createRng } from "@/lib/engine";

const LABELS: Record<AccountClass, string> = {
  A: "Actiu",
  P: "Passiu",
  PN: "Patrimoni net",
  I: "Ingrés",
  G: "Despesa",
};

const SIZES = [10, 20, 40, 0] as const; // 0 = tots

/** Per què una partida és de cada classe, quan el compte no té pista pròpia. */
const WHY: Record<AccountClass, string> = {
  A: "És un bé o un dret de l'empresa: va a l'actiu del balanç.",
  P: "És una obligació amb tercers (un deute): va al passiu del balanç.",
  PN: "Són recursos propis (aportacions dels socis i resultats retinguts): va al patrimoni net.",
  I: "Augmenta el resultat de l'exercici: va a la PyG com a ingrés.",
  G: "Disminueix el resultat de l'exercici: va a la PyG com a despesa.",
};

function newSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] ?? 1;
}

export function ClassificationPractice({ accounts }: { accounts: readonly Account[] }) {
  const byCode = useMemo(() => new Map(accounts.map((a) => [a.code, a])), [accounts]);
  const [size, setSize] = useState<number>(20);
  const [showCode, setShowCode] = useState(true);
  const [round, setRound] = useState<ClassificationItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<ClassificationAnswer[]>([]);
  const [startedAt, setStartedAt] = useState("");

  const start = useCallback(
    (n: number) => {
      setRound(buildRound(accounts, n === 0 ? accounts.length : n, createRng(newSeed())));
      setIndex(0);
      setAnswers([]);
      setStartedAt(new Date().toISOString());
    },
    [accounts],
  );

  // Ronda nova cada vegada que s'entra a la pàgina.
  // (Es fa després del primer pintat perquè l'atzar només existeix al navegador.)
  useEffect(() => {
    const id = requestAnimationFrame(() => start(20));
    return () => cancelAnimationFrame(id);
  }, [start]);

  const item = round?.[index];
  const current = answers[index];

  const answer = useCallback(
    (cls: AccountClass) => {
      if (!item || current) return;
      setAnswers((prev) => [...prev, grade(item.account, cls)]);
    },
    [item, current],
  );

  const next = useCallback(() => {
    if (!round || !current) return;
    if (index < round.length - 1) setIndex(index + 1);
    else setIndex(round.length); // pantalla final
  }, [round, current, index]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) {
        const cls = ACCOUNT_CLASSES[n - 1];
        if (cls) answer(cls);
      } else if (e.key === "Enter" && current) {
        e.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, next, current]);

  if (!round) {
    return <p className="text-muted">Preparant la ronda…</p>;
  }

  if (index >= round.length) {
    return (
      <Results
        answers={answers}
        byCode={byCode}
        onRestart={() => start(size)}
        startedAt={startedAt}
        size={size}
        setSize={setSize}
      />
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted">
          Compte {index + 1} de {round.length} · {answers.filter((a) => a.correct).length} encerts
        </span>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showCode}
            onChange={(e) => setShowCode(e.target.checked)}
          />
          Mostra el codi
        </label>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={round.length}
        aria-valuenow={answers.length}
        aria-label="Progrés de la ronda"
      >
        <div
          className="h-full bg-foreground transition-all"
          style={{ width: `${(answers.length / round.length) * 100}%` }}
        />
      </div>

      {item && (
        <section className="mt-6 rounded-2xl border border-line p-6 sm:p-8">
          <p className="text-sm text-muted">Com es classifica aquest compte?</p>
          <h2 className="mt-2 text-2xl font-semibold leading-snug sm:text-3xl" data-testid="compte">
            {item.account.name}
            {showCode && (
              <span className="ml-2 align-middle font-mono text-base font-normal text-muted">
                ({item.account.code})
              </span>
            )}
          </h2>

          <div
            className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5"
            role="group"
            aria-label="Classificació"
          >
            {ACCOUNT_CLASSES.map((cls, i) => {
              const isChosen = current?.chosen === cls;
              const isRight = !!current && item.account.cls === cls;
              const tone = !current
                ? "border-line hover:border-foreground"
                : isRight
                  ? "border-2 border-ok bg-ok-bg text-ok"
                  : isChosen
                    ? "border-2 border-bad bg-bad-bg text-bad"
                    : "border-line opacity-50";
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => answer(cls)}
                  disabled={!!current}
                  aria-pressed={isChosen}
                  className={`flex flex-col items-center rounded-xl border px-3 py-3 transition disabled:cursor-default ${tone}`}
                >
                  <span className="text-lg font-semibold">{cls}</span>
                  <span className="text-xs">{LABELS[cls]}</span>
                  <span className="mt-1 hidden font-mono text-[10px] text-muted sm:block">
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite">
            {current && (
              <div
                className={`mt-6 rounded-xl p-4 ${current.correct ? "bg-ok-bg" : "bg-bad-bg"}`}
                data-testid="correccio"
              >
                <p className={`font-semibold ${current.correct ? "text-ok" : "text-bad"}`}>
                  {current.correct
                    ? "Correcte"
                    : `Incorrecte: és ${classLabel(item.account, LABELS)}`}
                  {current.correct && item.account.contra && " · en negatiu"}
                </p>
                {item.account.note && <p className="mt-1 text-sm">{item.account.note}</p>}
                {!item.account.note && (
                  <p className="mt-1 text-sm">
                    {item.account.contra
                      ? `És un compte corrector: resta dins de la massa de ${LABELS[item.account.cls].toLowerCase()}.`
                      : WHY[item.account.cls]}
                  </p>
                )}
                <button
                  type="button"
                  onClick={next}
                  className="mt-4 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
                  autoFocus
                >
                  {index < round.length - 1 ? "Següent" : "Veure el resultat"}
                </button>
              </div>
            )}
          </div>
        </section>
      )}
      <p className="mt-4 text-xs text-muted">
        Drecera: tecles 1 a 5 per respondre i Retorn per continuar.
      </p>
    </div>
  );
}

function Results({
  answers,
  byCode,
  onRestart,
  size,
  setSize,
  startedAt,
}: {
  startedAt: string;
  answers: readonly ClassificationAnswer[];
  byCode: ReadonlyMap<string, Account>;
  onRestart: () => void;
  size: number;
  setSize: (n: number) => void;
}) {
  const s = summarize(answers, byCode);
  const mistakes = answers.filter((a) => !a.correct);
  const save = useCallback(
    () =>
      saveClassificationRun({
        startedAt,
        answers: answers.map((a) => ({ code: a.code, chosen: a.chosen })),
      }),
    [startedAt, answers],
  );
  return (
    <section data-testid="resultat">
      <SaveStatus save={save} />
      <p className="text-sm text-muted">Resultat de la ronda</p>
      <p className="mt-1 text-5xl font-semibold tracking-tight">
        {s.correct}/{s.total}
        <span className="ml-3 text-2xl text-muted">{s.percent} %</span>
      </p>

      <ul className="mt-6 grid grid-cols-5 gap-2 text-center text-sm">
        {ACCOUNT_CLASSES.map((cls) => {
          const c = s.byClass[cls];
          return (
            <li key={cls} className="rounded-lg border border-line p-2">
              <span className="block font-semibold">{cls}</span>
              <span className="text-muted">{c.total ? `${c.correct}/${c.total}` : "—"}</span>
            </li>
          );
        })}
      </ul>

      {mistakes.length > 0 && (
        <>
          <h2 className="mt-8 font-semibold">Repassa aquests comptes</h2>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
            {mistakes.map((m) => {
              const acc = byCode.get(m.code);
              if (!acc) return null;
              return (
                <li key={m.code} className="p-3 text-sm">
                  <span className="font-medium">
                    {acc.name} <span className="font-mono text-muted">({acc.code})</span>
                  </span>
                  <span className="block">
                    Has dit <span className="text-bad">{LABELS[m.chosen]}</span>, és{" "}
                    <span className="text-ok">{classLabel(acc, LABELS)}</span>.
                    {acc.note && <span className="text-muted"> {acc.note}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          Comptes per ronda
          <select
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="rounded-md border border-line bg-background px-2 py-1"
          >
            {SIZES.map((n) => (
              <option key={n} value={n}>
                {n === 0 ? "Tots" : n}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={onRestart}
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Nova ronda
        </button>
      </div>
    </section>
  );
}
