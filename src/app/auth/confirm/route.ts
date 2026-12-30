import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/db/server";
import { safeNext } from "@/lib/safe-next";

/** Enllaç de l'email amb token_hash: funciona des de qualsevol navegador. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(url.searchParams.get("next"));
  if (tokenHash && type) {
    const supabase = await createSupabaseServer().catch(() => null);
    const { error } = supabase
      ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      : { error: true };
    if (supabase && !error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/entrar?error=enllac", url.origin));
}
