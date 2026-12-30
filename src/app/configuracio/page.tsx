import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createSupabaseServer, getUser } from "@/lib/db/server";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Configuració" };

export default function ConfiguracioPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="display text-4xl sm:text-5xl">Configuració</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-muted">Carregant…</p>}>
          <Settings />
        </Suspense>
      </div>
    </main>
  );
}

async function Settings() {
  const user = await getUser();
  if (!user) {
    return (
      <p className="card p-4 text-sm">
        <Link href="/entrar?next=/configuracio" className="underline">
          Entra
        </Link>{" "}
        per canviar la configuració.
      </p>
    );
  }
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("profiles")
    .select("mastery_streak")
    .eq("id", user.id)
    .maybeSingle();
  return (
    <>
      <p className="mb-6 text-sm text-muted">Sessió iniciada com a {user.email}.</p>
      <SettingsForm initialStreak={data?.mastery_streak ?? 3} />
    </>
  );
}
