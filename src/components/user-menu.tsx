import Link from "next/link";
import { signOut } from "@/lib/actions/auth";
import { getUser } from "@/lib/db/server";

export async function UserMenu() {
  const user = await getUser();
  if (!user) {
    return (
      <Link
        href="/entrar"
        className="rounded-md border border-line px-2.5 py-1.5 text-sm hover:border-foreground"
      >
        Entra
      </Link>
    );
  }
  return (
    <form action={signOut} className="flex items-center gap-2 text-sm">
      <span
        className="hidden max-w-40 truncate text-muted sm:inline"
        title={user.email ?? undefined}
      >
        {user.email}
      </span>
      <button
        type="submit"
        className="rounded-md border border-line px-2.5 py-1.5 hover:border-foreground"
      >
        Surt
      </button>
    </form>
  );
}
