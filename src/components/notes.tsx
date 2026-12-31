import Link from "next/link";
import { EntryTable } from "./entry-view";
import { ReaderShell } from "./reader-shell";
import type { Block, NoteSection } from "@/lib/content/notes";

/** HTML dels nostres propis apunts, filtrat en generar-lo (vegeu `lib/content/notes.ts`). */
const html = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } });

const BOX = {
  formula: "border-line bg-surface",
  nota: "border-line bg-background/60",
  examen: "border-accent bg-accent/10",
  ojo: "border-bad/30 bg-bad-bg",
} as const;

function BlockView({ b }: { b: Block }) {
  switch (b.k) {
    case "h3":
      return <h3 className="mt-8 text-lg font-semibold" {...html(b.html)} />;
    case "h4":
      return <h4 className="mt-6 text-sm font-semibold" {...html(b.html)} />;
    case "p":
      return <p className="mt-3 text-[15px] leading-relaxed" {...html(b.html)} />;
    case "ul":
    case "ol": {
      const List = b.k;
      return (
        <List className="text-[15px] leading-relaxed">
          {b.items.map((x, i) => (
            <li key={i} {...html(x)} />
          ))}
        </List>
      );
    }
    case "box":
      return (
        <aside className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${BOX[b.tone]}`}>
          <p className={`font-semibold ${b.tone === "ojo" ? "text-bad" : ""}`}>{b.t}</p>
          <div className="mt-1.5" {...html(b.html)} />
        </aside>
      );
    case "table":
      return (
        <div className="mt-5 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left">
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} className="!p-2.5 font-medium" {...html(h)} />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="!p-2.5" {...html(c)} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "as":
      return (
        <figure className="mt-4 rounded-xl border border-line bg-background/60 p-4">
          {b.t && <figcaption className="mb-2 text-sm font-medium">{b.t}</figcaption>}
          <div className="overflow-x-auto">
            <EntryTable debit={b.debit} credit={b.credit} />
          </div>
          {b.note && <p className="mt-2 text-xs text-muted" {...html(b.note)} />}
        </figure>
      );
  }
}

export function Notes({
  sections,
  practice,
}: {
  sections: readonly NoteSection[];
  /** Pàgina on es practica el temari. */
  practice: string;
}) {
  return (
    <ReaderShell
      tabs={sections.map((s) => ({
        slug: s.slug,
        title: s.title,
        badge: s.tema === null ? "★" : `T${s.tema}`,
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
            lang="es"
            className="card prose-apunts scroll-mt-32 p-5 sm:p-8"
          >
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">
              {s.tema === null ? "Anexo" : `Tema ${s.tema}`}
            </p>
            <h2 className="display mt-1 text-3xl sm:text-4xl">{s.title}</h2>
            {s.blocks.map((b, j) => (
              <BlockView key={j} b={b} />
            ))}
            <div
              lang="ca"
              className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"
            >
              <Link href={practice} className="btn btn-ghost">
                Practica aquest tema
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
