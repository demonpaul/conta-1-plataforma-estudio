import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-4 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          aria-label="Plataforma Garnier, inici"
        >
          <Image src="/marca.png" alt="" width={28} height={28} className="rounded-md" priority />
          <span className="display hidden text-lg sm:inline">
            Plataforma <span className="text-accent-display">Garnier</span>
          </span>
        </Link>
        <NavLinks />
        <div className="ml-auto shrink-0">
          <Suspense fallback={<span className="text-sm text-muted">…</span>}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
