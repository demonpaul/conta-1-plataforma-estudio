import type { Metadata } from "next";
import { TEORIA } from "@/lib/content/teoria";
import { TheoryReader } from "./theory-reader";

export const metadata: Metadata = { title: "Teoria · Comptabilitat I" };

export default function TeoriaPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16">
      <header className="pt-8 pb-4">
        <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat I</p>
        <h1 className="display text-5xl">Teoria</h1>
        <p className="mt-2 text-muted">
          Tots els temes seguits: baixa per anar passant de tema o toca una pestanya per saltar-hi.
        </p>
      </header>
      <TheoryReader sections={TEORIA} />
    </main>
  );
}
