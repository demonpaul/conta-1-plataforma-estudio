"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { tryReadSupabaseEnv } from "@/lib/db/env";
import { createSupabaseServer } from "@/lib/db/server";
import { SUBJECTS } from "@/lib/subjects";

async function session() {
  if (!tryReadSupabaseEnv()) return null;
  const supabase = await createSupabaseServer().catch(() => null);
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  return userId ? { supabase, userId } : null;
}

export type SettingsResult = { ok: true } | { ok: false; message: string };

const streakSchema = z.number().int().min(1).max(10);

export async function updateMasteryStreak(value: number): Promise<SettingsResult> {
  const parsed = streakSchema.safeParse(value);
  if (!parsed.success) return { ok: false, message: "Ha de ser un número entre 1 i 10." };
  const s = await session();
  if (!s) return { ok: false, message: "Has d'entrar per canviar la configuració." };
  const { error } = await s.supabase
    .from("profiles")
    .update({ mastery_streak: parsed.data })
    .eq("id", s.userId);
  if (error) return { ok: false, message: "No s'ha pogut desar." };
  revalidatePath("/configuracio");
  return { ok: true };
}

/** Totes les dades de l'usuari, per descarregar-les (dret d'accés i portabilitat). */
export async function exportMyData(): Promise<
  { ok: true; json: string } | { ok: false; message: string }
> {
  const s = await session();
  if (!s) return { ok: false, message: "Has d'entrar per exportar les dades." };
  const [profile, attempts, answers, progress, runs] = await Promise.all([
    s.supabase.from("profiles").select("*").eq("id", s.userId).maybeSingle(),
    s.supabase.from("attempts").select("*").order("started_at"),
    s.supabase.from("attempt_answers").select("*").order("answered_at"),
    s.supabase.from("question_progress").select("*"),
    s.supabase.from("classification_runs").select("*").order("started_at"),
  ]);
  if (profile.error || attempts.error || answers.error || progress.error || runs.error) {
    return { ok: false, message: "No s'han pogut llegir les dades." };
  }
  const json = JSON.stringify(
    {
      exportat: new Date().toISOString(),
      perfil: profile.data,
      intents: attempts.data,
      respostes: answers.data,
      progres: progress.data,
      classificacio: runs.data,
    },
    null,
    2,
  );
  return { ok: true, json };
}

/** Esborra tot el progrés (intents, respostes, fallades i classificació). El perfil i el compte es queden. */
export async function deleteMyProgress(confirmation: string): Promise<SettingsResult> {
  if (confirmation.trim().toUpperCase() !== "ESBORRA") {
    return { ok: false, message: "Escriu ESBORRA per confirmar." };
  }
  const s = await session();
  if (!s) return { ok: false, message: "Has d'entrar per esborrar el progrés." };
  // Les respostes s'esborren en cascada amb els intents.
  const results = await Promise.all([
    s.supabase.from("attempts").delete().eq("user_id", s.userId),
    s.supabase.from("question_progress").delete().eq("user_id", s.userId),
    s.supabase.from("classification_runs").delete().eq("user_id", s.userId),
  ]);
  if (results.some((r) => r.error))
    return { ok: false, message: "No s'ha pogut esborrar tot el progrés." };
  for (const { path } of Object.values(SUBJECTS)) {
    revalidatePath(`${path}/estadistiques`);
    revalidatePath(`${path}/fallades`);
  }
  return { ok: true };
}
