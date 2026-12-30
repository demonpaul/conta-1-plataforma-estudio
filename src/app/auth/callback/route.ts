import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/db/server";
import { safeNext } from "@/lib/safe-next";

/** Enllaç de l'email (flux PKCE, codi): crea la sessió i torna a la pàgina d'origen. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));
  if (code) {
    const supabase = await createSupabaseServer().catch(() => null);
    const { error } = supabase ? await supabase.auth.exchangeCodeForSession(code) : { error: true };
    if (supabase && !error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/entrar?error=enllac", url.origin));
}
