import Link from "next/link";
import { ACCOUNTS } from "@/lib/content/accounts";
import { templates } from "@/lib/content/bank";
import { TEMES } from "@/lib/content/temes";

const SECTIONS = [
  {
    href: "/classificacio",
    n: "01",
    title: "Classificació",
    text: `A, P, PN, I o G. ${ACCOUNTS.length} comptes i una ronda nova cada vegada que hi entres.`,
    tag: "33 % de l'examen",
  },
  {
    href: "/estudi",
    n: "02",
    title: "Assentaments",
    text: `${templates.length} models en ${TEMES.length} temes, amb xifres noves i el perquè de cada opció.`,
    tag: "Per temes",
  },
  {
    href: "/examen",
    n: "03",
    title: "Simulacre",
    text: "Assentaments, classificació i PyG i balanç, amb nota sobre 10 i correcció.",
    tag: "Examen complet",
  },
  {
    href: "/teoria",
    n: "04",
    title: "Teoria",
    text: "Tots els temes seguits, amb exemples en format d'examen i les trampes típiques.",
    tag: "Per llegir",
  },
  {
    href: "/fallades",
    n: "05",
    title: "Fallades",
    text: "Els models que has fallat, fins que els encertes tres vegades seguides.",
    tag: "Amb sessió",
  },
  {
    href: "/estadistiques",
    n: "06",
    title: "Estadístiques",
    text: "Notes, encert per tema i historial de tot el que has fet.",
    tag: "Amb sessió",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16">
      <section className="relative pt-14 pb-10 sm:pt-20">
        <p className="text-sm font-medium text-muted">Comptabilitat I · PGC 2007</p>
        <h1 className="display mt-3 text-6xl sm:text-8xl">
          Plataforma
          <br />
          <span className="text-accent-display">Garnier</span>
        </h1>
        <div className="mt-3 h-2.5 w-56 -rotate-1 rounded-full bg-accent sm:w-80" aria-hidden />
        <p className="mt-6 max-w-xl text-lg text-muted">
          Practica exactament el que entra a l&apos;examen: assentaments, classificació del quadre
          de comptes i PyG i balanç.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/examen" className="btn btn-primary !px-5 !py-3 !text-base">
            Fes un simulacre
          </Link>
          <Link href="/teoria" className="btn btn-ghost !px-5 !py-3 !text-base">
            Repassa la teoria
          </Link>
        </div>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="card card-hover group flex h-full flex-col p-6">
              <div className="flex items-start justify-between">
                <span className="display text-4xl text-muted/40 transition group-hover:text-accent-display">
                  {s.n}
                </span>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                  {s.tag}
                </span>
              </div>
              <h2 className="mt-6 text-xl font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
              <span className="mt-auto pt-6 text-sm font-medium" aria-hidden>
                Entra →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
