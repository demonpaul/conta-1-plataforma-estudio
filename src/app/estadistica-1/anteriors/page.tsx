import type { Metadata } from "next";
import { PastExams } from "./past-exams";

export const metadata: Metadata = { title: "Exàmens anteriors · Estadística I" };

export default function AnteriorsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">Estadística I</p>
      <h1 className="display text-4xl sm:text-5xl">Exàmens anteriors</h1>
      <p className="mt-1 text-sm text-muted">
        Les preguntes d&apos;altres anys, amb les mateixes dades, l&apos;enunciat reescrit i els
        gràfics passats a taula.
      </p>
      <div className="mt-6">
        <PastExams />
      </div>
      <p className="mt-10 text-sm text-muted">
        En vols més?{" "}
        <a
          href="https://claude.ai/artifact/3RemY7QE17cGFh7TKDEZ8B"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Recull original amb exàmens de 2013 a 2026
        </a>
        .
      </p>
    </main>
  );
}
