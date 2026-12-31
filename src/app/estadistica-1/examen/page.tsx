import type { Metadata } from "next";
import { Exam } from "./exam";

export const metadata: Metadata = { title: "Simulacre d'examen · Estadística I" };

export default function ExamenPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">Estadística I</p>
      <h1 className="display text-4xl sm:text-5xl">Simulacre d&apos;examen</h1>
      <p className="mt-1 text-sm text-muted">
        18 preguntes amb un repartiment semblant al dels exàmens d&apos;altres anys. Cada examen és
        nou.
      </p>
      <div className="mt-6">
        <Exam />
      </div>
    </main>
  );
}
