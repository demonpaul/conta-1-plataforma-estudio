import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { tryReadSupabaseEnv } from "./env";

/** Client de Supabase per a Server Components, Server Actions i Route Handlers, amb la sessió de l'usuari. */
export async function createSupabaseServer() {
  // Primer les galetes: així, en prerenderitzar, la pàgina s'atura aquí i no cal la configuració.
  const cookieStore = await cookies();
  const env = tryReadSupabaseEnv();
  if (!env) throw new Error("Falta la configuració de Supabase");
  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet)
              cookieStore.set(name, value, options);
          } catch {
            // Cridat des d'un Server Component: el proxy ja renova la sessió.
          }
        },
      },
    },
  );
}

/** Usuari autenticat (validat contra Supabase, no només la galeta), o null. */
export async function getUser() {
  const cookieStore = await cookies();
  if (!cookieStore.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  if (!tryReadSupabaseEnv()) return null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}
