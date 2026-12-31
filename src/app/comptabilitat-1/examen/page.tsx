import type { Metadata } from "next";
import { ExamSession } from "./exam-session";

export const metadata: Metadata = { title: "Simulacre d'examen · Comptabilitat I" };

export default function ExamenPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat I</p>
      <h1 className="display text-4xl sm:text-5xl">Simulacre d&apos;examen</h1>
      <p className="mt-1 text-sm text-muted">
        Assentaments, classificació de comptes i PyG i balanç, com a l&apos;examen. Cada examen és
        nou.
      </p>
      <div className="mt-6">
        <ExamSession />
      </div>
    </main>
  );
}
