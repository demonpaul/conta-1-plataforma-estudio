import Link from "next/link";
import { Suspense } from "react";
import { CONTENT } from "@/lib/content/registry";
import { createSupabaseServer, getUser } from "@/lib/db/server";
import { SUBJECTS, type SubjectId, prefixPattern } from "@/lib/subjects";

const fmt = (n: number) => n.toFixed(2).replace(".", ",");
const date = (s: string) =>
  new Intl.DateTimeFormat("ca-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(s));
const MODE: Record<string, string> = { examen: "Examen", estudi: "Estudi", falladas: "Fallades" };

export function SubjectStats({ subject }: { subject: SubjectId }) {
  const s = SUBJECTS[subject];
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">{s.name}</p>
      <h1 className="display text-4xl sm:text-5xl">Estadístiques i historial</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-muted">Carregant…</p>}>
          <Stats subject={subject} />
        </Suspense>
      </div>
    </main>
  );
}

/** Filtra per assignatura amb el prefix de les plantilles; Comptabilitat I és tot el que no en porta cap. */
const OTHER_PREFIXES = Object.values(SUBJECTS).filter((s) => s.prefix);

async function Stats({ subject }: { subject: SubjectId }) {
  const { path, prefix, sections } = SUBJECTS[subject];
  const { temes: TEMES, lang } = CONTENT[subject];
  const hasClassification = sections.some((x) => x.slug === "classificacio");
  const user = await getUser();
  if (!user) {
    return (
      <p className="card p-4 text-sm">
        <Link href={`/entrar?next=${path}/estadistiques`} className="underline">
          Entra
        </Link>{" "}
        per veure les teves estadístiques.
      </p>
    );
  }
  const supabase = await createSupabaseServer();
  // Cada intent té almenys una resposta desada: la seva plantilla diu de quina assignatura és.
  let attemptsQuery = supabase
    .from("attempts")
    .select(
      "id, mode, tema, finished_at, total, correct, score, duration_s, attempt_answers!inner(template_id)",
    )
    .not("finished_at", "is", null)
    .limit(1, { referencedTable: "attempt_answers" });
  let answersQuery = supabase
    .from("attempt_answers")
    .select("tema, is_correct")
    .not("is_correct", "is", null);
  if (prefix) {
    const own = prefixPattern(SUBJECTS[subject]);
    attemptsQuery = attemptsQuery.like("attempt_answers.template_id", own);
    answersQuery = answersQuery.like("template_id", own);
  } else {
    for (const other of OTHER_PREFIXES) {
      const pattern = prefixPattern(other);
      attemptsQuery = attemptsQuery.not("attempt_answers.template_id", "like", pattern);
      answersQuery = answersQuery.not("template_id", "like", pattern);
    }
  }
  const [attempts, answers, runs] = await Promise.all([
    attemptsQuery.order("finished_at", { ascending: false }).limit(50),
    answersQuery.order("answered_at", { ascending: false }).limit(5000),
    hasClassification
      ? supabase
          .from("classification_runs")
          .select("total, correct, finished_at")
          .order("finished_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (attempts.error || answers.error || runs.error) {
    return <p className="text-sm text-bad">No s&apos;han pogut carregar les estadístiques.</p>;
  }

  const exams = attempts.data.filter((a) => a.mode === "examen");
  const avgExam = exams.length
    ? exams.reduce((s, a) => s + Number(a.score ?? 0), 0) / exams.length
    : null;
  const classTotal = runs.data.reduce((s, r) => s + r.total, 0);
  const classOk = runs.data.reduce((s, r) => s + r.correct, 0);
  const perTema = new Map<number, { total: number; ok: number }>();
  for (const a of answers.data) {
    if (a.tema === null) continue;
    const s = perTema.get(a.tema) ?? { total: 0, ok: 0 };
    s.total++;
    if (a.is_correct) s.ok++;
    perTema.set(a.tema, s);
  }

  if (attempts.data.length === 0 && runs.data.length === 0) {
    return (
      <p className="card p-4 text-sm">
        Encara no tens resultats desats. Comença per{" "}
        {hasClassification && (
          <>
            {" "}
            <Link href={`${path}/classificacio`} className="underline">
              classificació
            </Link>
            ,{" "}
          </>
        )}
        <Link href={`${path}/estudi`} className="underline">
          estudi
        </Link>{" "}
        o un{" "}
        <Link href={`${path}/examen`} className="underline">
          examen
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="space-y-10">
      <ul className="grid gap-3 sm:grid-cols-3">
        <li className="card p-4">
          <span className="text-xs text-muted">Exàmens fets</span>
          <p className="text-3xl font-semibold tabular-nums">{exams.length}</p>
        </li>
        <li className="card p-4">
          <span className="text-xs text-muted">Nota mitjana d&apos;examen</span>
          <p className="text-3xl font-semibold tabular-nums">
            {avgExam === null ? "—" : fmt(avgExam)}
          </p>
        </li>
        {hasClassification && (
          <li className="card p-4">
            <span className="text-xs text-muted">Encert en classificació</span>
            <p className="text-3xl font-semibold tabular-nums">
              {classTotal ? `${Math.round((classOk / classTotal) * 100)} %` : "—"}
            </p>
          </li>
        )}
      </ul>

      <section>
        <h2 className="font-semibold">Encert per tema</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-1 font-normal">Tema</th>
              <th className="py-1 text-right font-normal">Respostes</th>
              <th className="py-1 pl-4 font-normal">Encert</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {TEMES.map((t) => {
              const s = perTema.get(t.n);
              const p = s && s.total ? s.ok / s.total : null;
              return (
                <tr key={t.n}>
                  <td className="py-2" lang={lang}>
                    {t.n}. {t.title}
                  </td>
                  <td className="py-2 text-right tabular-nums text-muted">{s?.total ?? 0}</td>
                  <td className="py-2 pl-4">
                    {p === null ? (
                      <span className="text-muted">—</span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2 w-24 overflow-hidden rounded-full bg-surface"
                          aria-hidden
                        >
                          <span
                            className={`block h-full ${p >= 0.7 ? "bg-ok" : p >= 0.5 ? "bg-foreground" : "bg-bad"}`}
                            style={{ width: `${Math.round(p * 100)}%` }}
                          />
                        </span>
                        <span className="tabular-nums">{Math.round(p * 100)} %</span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="font-semibold">Historial</h2>
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line text-sm">
          {attempts.data.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3">
              <span className="w-20 font-medium">{MODE[a.mode] ?? a.mode}</span>
              <span className="text-muted">{a.finished_at ? date(a.finished_at) : ""}</span>
              <span className="text-muted">
                {a.tema
                  ? TEMES.find((t) => t.n === a.tema)?.title
                  : a.mode === "examen"
                    ? "Tot el temari"
                    : "Diversos temes"}
              </span>
              <span className="ml-auto tabular-nums">
                {a.mode === "examen" ? (
                  <strong>{fmt(Number(a.score ?? 0))}</strong>
                ) : (
                  `${a.correct}/${a.total}`
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
