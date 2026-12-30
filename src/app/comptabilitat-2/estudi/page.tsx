import type { Metadata } from "next";
import { Study } from "./study";

export const metadata: Metadata = { title: "Estudi per temes · Comptabilitat II" };

export default function EstudiPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat II</p>
      <h1 className="display text-4xl sm:text-5xl">Estudi per temes</h1>
      <p className="mt-1 text-sm text-muted">
        Assentaments, càlculs i teoria dels 16 temes. Respon i mira el perquè de cada opció, amb la
        fórmula i els càlculs. Les xifres són noves cada vegada.
      </p>
      <div className="mt-6">
        <Study />
      </div>
    </main>
  );
}
