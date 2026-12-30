import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { tryReadSupabaseEnv } from "./env";

/** Renova el token de Supabase a cada petició i el passa als Server Components i al navegador. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = tryReadSupabaseEnv();
  // Sense configuració (proves locals) o sense sessió no hi ha res a renovar.
  if (!env || !request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return response;
  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet)
            response.cookies.set(name, value, options);
          for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v);
        },
      },
    },
  );
  // No posar codi entre createServerClient i getClaims.
  await supabase.auth.getClaims();
  return response;
}
