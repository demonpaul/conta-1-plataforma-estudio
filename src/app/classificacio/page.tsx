import type { Metadata } from "next";
import { ACCOUNTS } from "@/lib/content/accounts";
import { ClassificationPractice } from "./classification-practice";

export const metadata: Metadata = { title: "Classificació de comptes" };

export default function ClassificacioPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Classificació de comptes</h1>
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
