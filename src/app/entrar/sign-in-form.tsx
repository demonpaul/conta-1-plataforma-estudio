"use client";

import { useActionState } from "react";
import { type SignInState, signIn } from "@/lib/actions/auth";

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {
    status: "idle",
  });
  if (state.status === "sent") {
    return (
      <p className="rounded-xl bg-ok-bg p-4 text-sm" role="status">
        T&apos;hem enviat un enllaç per entrar. Obre&apos;l des d&apos;aquest mateix navegador.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-3">
      {next && <input type="hidden" name="next" value={next} />}
      <label htmlFor="email" className="block text-sm font-medium">
        Correu electrònic
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        className="w-full rounded-lg border border-line bg-background px-3 py-2"
      />
      {state.status === "error" && (
        <p className="text-sm text-bad" role="alert">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
      >
        {pending ? "Enviant…" : "Envia'm l'enllaç"}
      </button>
    </form>
  );
}
