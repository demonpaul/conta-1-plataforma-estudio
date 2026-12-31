import type { Metadata } from "next";
import { ACCOUNTS } from "@/lib/content/accounts";
import { ClassificationPractice } from "./classification-practice";

export const metadata: Metadata = { title: "Classificació de comptes · Comptabilitat I" };

export default function ClassificacioPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat I</p>
      <h1 className="display text-4xl sm:text-5xl">Classificació de comptes</h1>
      <p className="mt-1 text-sm text-muted">
        A actiu · P passiu · PN patrimoni net · I ingrés · G despesa. Cada vegada que entres comença
        una ronda nova.
      </p>
      <div className="mt-6">
        <ClassificationPractice accounts={ACCOUNTS} />
      </div>
    </main>
  );
}
