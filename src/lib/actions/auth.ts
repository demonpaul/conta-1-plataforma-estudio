"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/db/server";
import { safeNext } from "@/lib/safe-next";

export interface SignInState {
  status: "idle" | "sent" | "error";
  message?: string;
}

const schema = z.object({ email: z.email().max(254), next: z.string().max(200).optional() });

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const parsed = schema.safeParse({
    email: form.get("email"),
    next: form.get("next") ?? undefined,
  });
  if (!parsed.success) return { status: "error", message: "Escriu un correu vàlid." };

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const next = safeNext(parsed.data.next);
  const supabase = await createSupabaseServer().catch(() => null);
  if (!supabase)
    return { status: "error", message: "L'inici de sessió no està disponible ara mateix." };
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) {
    return {
      status: "error",
      message:
        error.status === 429
          ? "Has demanat massa enllaços. Espera uns minuts i torna-ho a provar."
          : "No s'ha pogut enviar l'enllaç. Torna-ho a provar.",
    };
  }
  return { status: "sent" };
}

export async function signOut() {
  const supabase = await createSupabaseServer().catch(() => null);
  await supabase?.auth.signOut();
  redirect("/");
}
