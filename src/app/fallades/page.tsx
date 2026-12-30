import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { bank } from "@/lib/content/bank";
import { TEMES } from "@/lib/content/temes";
import { createSupabaseServer, getUser } from "@/lib/db/server";
import { StudySession } from "../estudi/study-session";

export const metadata: Metadata = { title: "Fallades" };

export default function FalladesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Fallades</h1>
      <p className="mt-1 text-sm text-muted">
        Els models d&apos;assentament que has fallat a l&apos;estudi o a l&apos;examen. Un model
        surt de la llista quan l&apos;encertes tres vegades seguides.
      </p>
      <div className="mt-6">
        <Suspense fallback={<p className="text-muted">Carregant…</p>}>
          <Fallades />
        </Suspense>
      </div>
    </main>
  );
}

async function Fallades() {
  const user = await getUser();
  if (!user) {
    return (
      <p className="rounded-xl border border-line p-4 text-sm">
        <Link href="/entrar?next=/fallades" className="underline">
          Entra
        </Link>{" "}
        per veure i practicar les teves fallades.
      </p>
    );
  }
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("question_progress")
    .select("question_key, tema, fails, streak")
    .eq("mastered", false)
    .order("fails", { ascending: false });
  if (error) return <p className="text-sm text-bad">No s&apos;han pogut carregar les fallades.</p>;
  const rows = (data ?? []).filter((r) => bank.get(r.question_key));
  if (rows.length === 0) {
    return (
      <p className="rounded-xl bg-ok-bg p-4 text-sm">
        No tens cap model pendent. Practica a{" "}
        <Link href="/estudi" className="underline">
          Estudi
        </Link>{" "}
        o fes un{" "}
        <Link href="/examen" className="underline">
          examen
        </Link>
        .
      </p>
    );
  }
  const byTema = new Map<number, number>();
  for (const r of rows) {
    const t = r.tema ?? bank.get(r.question_key)?.tema ?? 0;
    byTema.set(t, (byTema.get(t) ?? 0) + 1);
  }
  return (
    <div>
      <ul className="mb-6 flex flex-wrap gap-2 text-xs">
        {[...byTema.entries()]
          .sort(([a], [b]) => a - b)
          .map(([t, n]) => (
            <li key={t} className="rounded-full border border-line px-2.5 py-1">
              {TEMES.find((x) => x.n === t)?.title ?? "Altres"} · {n}
            </li>
          ))}
      </ul>
      <StudySession mode="falladas" templateIds={rows.map((r) => r.question_key)} />
    </div>
  );
}
