import Link from "next/link";
import { templates as c1Templates } from "@/lib/content/bank";
import { bank as c2Bank } from "@/lib/content/c2/bank";
import { TEMES as C2_TEMES } from "@/lib/content/c2/temes";
import { VIDEOS } from "@/lib/content/c2/videos";
import { TEMES as C1_TEMES } from "@/lib/content/temes";
import { SUBJECTS } from "@/lib/subjects";

const CARDS = [
  {
    ...SUBJECTS.c1,
    text: "Assentaments amb IVA, classificació del quadre de comptes i PyG i balanç.",
    facts: [`${C1_TEMES.length} temes`, `${c1Templates.length} models`, "Classificació"],
  },
  {
    ...SUBJECTS.c2,
    text: "Immobilitzat, inversions financeres, fons propis, subvencions, impostos i divises.",
    facts: [
      `${C2_TEMES.length} temes`,
      `${c2Bank.templates.length} models`,
      `${VIDEOS.length} vídeos`,
    ],
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16">
      <section className="pt-14 pb-10 sm:pt-20">
        <h1 className="display text-6xl sm:text-8xl">
          Plataforma
          <br />
          <span className="text-accent-display">Garnier</span>
        </h1>
        <div className="mt-3 h-2.5 w-56 -rotate-1 rounded-full bg-accent sm:w-80" aria-hidden />
        <p className="mt-8 text-xl font-semibold">Quina assignatura vols estudiar?</p>
      </section>

      <ul className="grid gap-4 md:grid-cols-2">
        {CARDS.map((c) => (
          <li key={c.id}>
            <Link href={c.path} className="card card-hover flex h-full min-h-56 flex-col p-7">
              <h2 className="display text-4xl sm:text-5xl">{c.name}</h2>
              <p className="mt-3 max-w-sm text-muted">{c.text}</p>
              <span className="mt-auto flex flex-wrap gap-2 pt-8">
                {c.facts.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-line bg-background/60 px-2.5 py-0.5 text-xs font-medium"
                  >
                    {f}
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
        <li className="card flex flex-wrap items-center justify-between gap-3 border-dashed p-6 md:col-span-2">
          <span>
            <span className="display text-2xl text-muted">Estadística I</span>
            <span className="block text-sm text-muted">
              En preparació: pràctica, estudi, teoria i exàmens d&apos;altres anys.
            </span>
          </span>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-muted">
            Aviat
          </span>
        </li>
      </ul>
    </main>
  );
}
