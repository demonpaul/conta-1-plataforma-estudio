import type { Metadata } from "next";
import Link from "next/link";
import { EntryView } from "@/components/entry-view";
import { TEORIA } from "@/lib/content/teoria";

export const metadata: Metadata = { title: "Teoria" };

export default function TeoriaPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Teoria</h1>
      <p className="mt-1 text-sm text-muted">
        El resum de cada tema, amb els assentaments clau en format d&apos;examen i les trampes més
        habituals.
      </p>

      <nav aria-label="Índex" className="mt-6 rounded-xl border border-line p-4">
        <ol className="grid gap-1 text-sm sm:grid-cols-2">
          {TEORIA.map((s) => (
            <li key={s.slug}>
              <a href={`#${s.slug}`} className="hover:underline">
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10 space-y-14">
        {TEORIA.map((s) => (
          <section key={s.slug} id={s.slug} className="scroll-mt-6">
            <h2 className="text-xl font-semibold">{s.title}</h2>
            <p className="mt-2">{s.summary}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>

            {s.table && (
              <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-sm">
                  <thead className="bg-surface text-left">
                    <tr>
                      {s.table.head.map((h) => (
                        <th key={h} className="p-2 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {s.table.rows.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i} className={`p-2 ${i === 1 ? "font-semibold" : ""}`}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {s.examples && s.examples.length > 0 && (
              <div className="mt-5 space-y-3">
                {s.examples.map((ex) => (
                  <figure key={ex.title} className="rounded-xl border border-line p-3">
                    <figcaption className="mb-2 text-sm font-medium">{ex.title}</figcaption>
                    <div className="overflow-x-auto">
                      <EntryView value={ex.entry} />
                    </div>
                  </figure>
                ))}
              </div>
            )}

            {s.traps && s.traps.length > 0 && (
              <div className="mt-4 rounded-xl bg-bad-bg p-3 text-sm">
                <p className="font-semibold text-bad">Compte amb això</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {s.traps.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-4 text-sm">
              {s.slug === "classificacio" ? (
                <Link href="/classificacio" className="underline">
                  Practica la classificació
                </Link>
              ) : (
                <Link href="/estudi" className="underline">
                  Practica aquest tema
                </Link>
              )}
            </p>
          </section>
        ))}
      </div>
    </main>
  );
}
