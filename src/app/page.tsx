import Link from "next/link";
import { ACCOUNTS } from "@/lib/content/accounts";

const SECTIONS = [
  {
    href: "/classificacio",
    title: "Classificació de comptes",
    text: `Classifica comptes del quadre com a actiu, passiu, patrimoni net, ingrés o despesa. ${ACCOUNTS.length} comptes, ronda nova cada vegada que hi entres.`,
    tag: "33 % de l'examen",
    ready: true,
  },
  {
    href: "/estudi",
    title: "Assentaments per temes",
    text: "Tria els temes i practica els assentaments amb correcció i explicació de cada opció.",
    tag: "10 temes",
    ready: true,
  },
  {
    href: "/examen",
    title: "Simulacre d'examen",
    text: "Assentaments, classificació i PyG i balanç, com a l'examen, amb nota sobre 10 i correcció.",
    tag: "Examen complet",
    ready: true,
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="font-display text-5xl uppercase leading-none tracking-wide sm:text-6xl">
        Plataforma <span className="text-accent-display">Garnier</span>
      </h1>
      <div className="mt-2 h-2 w-48 -rotate-1 rounded-full bg-accent" aria-hidden />
      <p className="mt-2 max-w-2xl text-muted">
        Practica el que entra a l&apos;examen de Comptabilitat I: assentaments, classificació del
        quadre de comptes i PyG i balanç.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => {
          const body = (
            <>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                  s.ready ? "bg-accent text-accent-ink" : "bg-surface text-muted"
                }`}
              >
                {s.tag}
              </span>
              <h2 className="mt-3 text-lg font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </>
          );
          return (
            <li key={s.href}>
              {s.ready ? (
                <Link
                  href={s.href}
                  className="block h-full rounded-xl border border-line p-5 transition hover:border-foreground"
                >
                  {body}
                </Link>
              ) : (
                <div
                  className="block h-full rounded-xl border border-dashed border-line p-5 opacity-70"
                  aria-disabled="true"
                >
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
