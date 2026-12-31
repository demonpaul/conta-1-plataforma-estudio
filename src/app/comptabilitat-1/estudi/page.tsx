import type { Metadata } from "next";
import { Study } from "./study";

export const metadata: Metadata = { title: "Assentaments per temes · Comptabilitat I" };

export default function EstudiPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat I</p>
      <h1 className="display text-4xl sm:text-5xl">Assentaments per temes</h1>
      <p className="mt-1 text-sm text-muted">
        Tria els temes, respon i mira per què cada opció és correcta o no. Cada pregunta té xifres
        noves.
      </p>
      <div className="mt-6">
        <Study />
      </div>
    </main>
  );
}
