/** Només acceptem redireccions internes ("/examen"), mai a un altre domini ("//evil.com", "https://…"). */
export function safeNext(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\"))
    return fallback;
  return next;
}
