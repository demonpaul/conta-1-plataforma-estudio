import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { UserMenu } from "./user-menu";
import { NAV } from "./nav";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2" aria-label="Plataforma Garnier, inici">
          <Image src="/marca.png" alt="" width={28} height={28} className="rounded-md" priority />
          <span className="font-display text-lg uppercase tracking-wide">
            Plataforma <span className="text-accent-display">Garnier</span>
          </span>
        </Link>
        <nav aria-label="Seccions" className="flex flex-wrap gap-1 text-sm">
          {NAV.slice(1).map((item) =>
            item.ready ? (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-2.5 py-1.5 hover:bg-surface"
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.href}
                className="cursor-not-allowed rounded-md px-2.5 py-1.5 text-muted"
                title="Aviat"
                aria-disabled="true"
              >
                {item.label}
              </span>
            ),
          )}
        </nav>
        <div className="ml-auto">
          <Suspense fallback={<span className="text-sm text-muted">…</span>}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
