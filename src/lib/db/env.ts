import { z } from "zod";

/**
 * Variables públiques de Supabase. Són públiques per disseny (van al navegador);
 * la protecció de les dades la fa RLS. La clau `service_role` no s'utilitza mai.
 */
const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url().refine((u) => u.startsWith("https://"), "Ha de ser https"),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(20)
    .refine((k) => !k.startsWith("sb_secret_"), "No s'ha de fer servir una clau secreta"),
});

export type SupabaseEnv = z.infer<typeof schema>;

export function readSupabaseEnv(
  source: Record<string, string | undefined> = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
): SupabaseEnv {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const camps = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Configuració de Supabase invàlida: ${camps}`);
  }
  return parsed.data;
}

/** Com `readSupabaseEnv`, però retorna null si falta la configuració (l'app funciona sense desar). */
export function tryReadSupabaseEnv(
  source?: Record<string, string | undefined>,
): SupabaseEnv | null {
  try {
    return source ? readSupabaseEnv(source) : readSupabaseEnv();
  } catch {
    return null;
  }
}
