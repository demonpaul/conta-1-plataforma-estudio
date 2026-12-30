import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TEMES } from "@/lib/content/temes";
import { createSupabaseServer, getUser } from "@/lib/db/server";

export const metadata: Metadata = { title: "Estadístiques" };

const fmt = (n: number) => n.toFixed(2).replace(".", ",");
const date = (s: string) =>
  new Intl.DateTimeFormat("ca-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(s));
const MODE: Record<string, string> = { examen: "Examen", estudi: "Estudi", falladas: "Fallades" };

export default function EstadistiquesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Estadístiques i historial</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-muted">Carregant…</p>}>
          <Stats />
        </Suspense>
      </div>
    </main>
  );
}

async function Stats() {
  const user = await getUser();
  if (!user) {
    return (
      <p className="rounded-xl border border-line p-4 text-sm">
        <Link href="/entrar?next=/estadistiques" className="underline">
          Entra
        </Link>{" "}
        per veure les teves estadístiques.
      </p>
    );
  }
  const supabase = await createSupabaseServer();
  const [attempts, answers, runs] = await Promise.all([
    supabase
      .from("attempts")
      .select("id, mode, tema, finished_at, total, correct, score, duration_s")
      .not("finished_at", "is", null)
      .order("finished_at", { ascending: false })
      .limit(50),
    supabase
      .from("attempt_answers")
      .select("tema, is_correct")
      .not("is_correct", "is", null)
      .limit(5000),
    supabase
      .from("classification_runs")
      .select("total, correct, finished_at")
      .order("finished_at", { ascending: false })
      .limit(100),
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
      <p className="rounded-xl border border-line p-4 text-sm">
        Encara no tens resultats desats. Comença per{" "}
        <Link href="/classificacio" className="underline">
          classificació
        </Link>
        ,{" "}
        <Link href="/estudi" className="underline">
          estudi
        </Link>{" "}
        o un{" "}
        <Link href="/examen" className="underline">
          examen
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="space-y-10">
      <ul className="grid gap-3 sm:grid-cols-3">
        <li className="rounded-xl border border-line p-4">
          <span className="text-xs text-muted">Exàmens fets</span>
          <p className="text-3xl font-semibold tabular-nums">{exams.length}</p>
        </li>
        <li className="rounded-xl border border-line p-4">
          <span className="text-xs text-muted">Nota mitjana d&apos;examen</span>
          <p className="text-3xl font-semibold tabular-nums">
            {avgExam === null ? "—" : fmt(avgExam)}
          </p>
        </li>
        <li className="rounded-xl border border-line p-4">
          <span className="text-xs text-muted">Encert en classificació</span>
          <p className="text-3xl font-semibold tabular-nums">
            {classTotal ? `${Math.round((classOk / classTotal) * 100)} %` : "—"}
          </p>
        </li>
      </ul>

      <section>
        <h2 className="font-semibold">Encert per tema (assentaments)</h2>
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
                  <td className="py-2">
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
