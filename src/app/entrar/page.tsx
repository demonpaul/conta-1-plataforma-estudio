import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Entra" };

export default function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Entra per desar el progrés</h1>
      <p className="mt-2 text-sm text-muted">
        Et enviarem un enllaç al correu; no cal contrasenya. Pots practicar sense entrar, però
        aleshores no es desen les fallades, les estadístiques ni l&apos;historial.
      </p>
      <Suspense fallback={<div className="mt-6 h-24" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <>
      {sp.error === "enllac" && (
        <p className="mt-4 rounded-xl bg-bad-bg p-3 text-sm text-bad" role="alert">
          L&apos;enllaç no és vàlid o ha caducat. Demana&apos;n un de nou.
        </p>
      )}
      <div className="mt-6">
        <SignInForm next={next} />
      </div>
    </>
  );
}
