import type { Metadata } from "next";
import { ExamSession } from "./exam-session";

export const metadata: Metadata = { title: "Simulacre d'examen" };

export default function ExamenPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Simulacre d&apos;examen</h1>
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
