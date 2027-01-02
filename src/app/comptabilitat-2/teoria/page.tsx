import type { Metadata } from "next";
import { Notes } from "@/components/notes";
import { TheoryTabs } from "@/components/theory-tabs";
import { APUNTES } from "@/lib/content/c2/teoria";

export const metadata: Metadata = { title: "Teoria · Comptabilitat II" };

export default function TeoriaPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16">
      <header className="pt-8 pb-4">
        <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat II</p>
        <h1 className="display text-5xl">Teoria</h1>
        <TheoryTabs base="/comptabilitat-2/teoria" current="Apunts" />
        <p className="mt-4 text-muted">
          {APUNTES.length} apartats seguits, amb els assentaments en format d&apos;examen: baixa o
          toca una pestanya per saltar-hi.
        </p>
      </header>
      <Notes sections={APUNTES} practice="/comptabilitat-2/estudi" />
    </main>
  );
}
