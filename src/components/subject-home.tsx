import Link from "next/link";
import { SUBJECTS, type SubjectId } from "@/lib/subjects";

export interface SubjectCard {
  /** Segment dins de l'assignatura, p. ex. "estudi". */
  slug: string;
  title: string;
  text: string;
  tag: string;
}

/** Portada d'una assignatura: què hi vols fer. */
export function SubjectHome({
  subject,
  subtitle,
  intro,
  cards,
}: {
  subject: SubjectId;
  subtitle: string;
  intro: string;
  cards: readonly SubjectCard[];
}) {
  const { name, path } = SUBJECTS[subject];
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16">
      <section className="pt-10 pb-8 sm:pt-14">
        <Link href="/" className="text-sm text-muted hover:text-foreground">
          ← Assignatures
        </Link>
        <h1 className="display mt-3 text-5xl sm:text-7xl">{name}</h1>
        <p className="mt-3 text-sm font-medium text-muted">{subtitle}</p>
        <p className="mt-4 max-w-xl text-lg text-muted">{intro}</p>
      </section>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.slug}>
            <Link
              href={`${path}/${c.slug}`}
              className="card card-hover group flex h-full flex-col p-6"
            >
              <span className="self-start rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                {c.tag}
              </span>
              <h2 className="mt-5 text-xl font-semibold">{c.title}</h2>
              <p className="mt-1 text-sm text-muted">{c.text}</p>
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
