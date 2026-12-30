import Link from "next/link";
import { EntryView } from "@/components/entry-view";
import { ReaderShell } from "@/components/reader-shell";
import { catalog } from "@/lib/content/accounts";
import type { TheorySection } from "@/lib/content/teoria";

export function TheoryReader({ sections }: { sections: readonly TheorySection[] }) {
  return (
    <ReaderShell
      tabs={sections.map((s, i) => ({
        slug: s.slug,
        title: s.title,
        badge: i === 0 ? "★" : String(i),
      }))}
    >
      {sections.map((s, i) => {
        const next = sections[i + 1];
        return (
          <article
            key={s.slug}
            id={s.slug}
            role="tabpanel"
            aria-label={s.title}
            className="card scroll-mt-32 p-6 sm:p-8"
          >
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">
              {i === 0 ? "Mètode" : `Tema ${s.tema ?? i}`}
            </p>
            <h2 className="display mt-1 text-4xl sm:text-5xl">{s.title}</h2>
            <p className="mt-4 text-lg">{s.summary}</p>

            <ul className="mt-5 space-y-2">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>

            {s.table && (
              <div className="mt-6 overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-sm">
                  <thead className="bg-surface text-left">
                    <tr>
                      {s.table.head.map((h) => (
                        <th key={h} className="p-2.5 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {s.table.rows.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, j) => (
                          <td
                            key={j}
                            className={`p-2.5 ${j === 1 ? "font-semibold whitespace-nowrap" : ""}`}
                          >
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
              <>
                <h3 className="mt-8 text-sm font-semibold tracking-wider text-muted uppercase">
                  Exemples
                </h3>
                <div className="mt-3 grid gap-3">
                  {s.examples.map((ex) => (
                    <figure
                      key={ex.title}
                      className="rounded-xl border border-line bg-background/60 p-4"
                    >
                      <figcaption className="mb-2 text-sm font-medium">{ex.title}</figcaption>
                      <div className="overflow-x-auto">
                        <EntryView value={ex.entry} catalog={catalog} />
                      </div>
                    </figure>
                  ))}
                </div>
              </>
            )}

            {s.traps && s.traps.length > 0 && (
              <div className="mt-6 rounded-xl border border-bad/30 bg-bad-bg p-4 text-sm">
                <p className="font-semibold text-bad">Compte amb això</p>
                <ul className="mt-2 space-y-1.5">
                  {s.traps.map((t) => (
                    <li key={t} className="flex gap-2">
                      <span aria-hidden>⚠</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <Link
                href={
                  s.slug === "classificacio"
                    ? "/comptabilitat-1/classificacio"
                    : "/comptabilitat-1/estudi"
                }
                className="btn btn-ghost"
              >
                {s.slug === "classificacio" ? "Practica la classificació" : "Practica aquest tema"}
              </Link>
              {next && (
                <a href={`#${next.slug}`} className="btn btn-primary">
                  Següent: {next.title} ↓
                </a>
              )}
            </div>
          </article>
        );
      })}
    </ReaderShell>
  );
}
