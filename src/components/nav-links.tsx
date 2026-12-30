"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav";

/** Enllaços de secció; al mòbil es desplacen horitzontalment en lloc de saltar de línia. */
export function NavLinks() {
  const path = usePathname();
  return (
    <nav
      aria-label="Seccions"
      className="-mx-1 min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]"
    >
      <ul className="flex w-max gap-1 px-1 text-sm">
        {NAV.slice(1)
          .filter((i) => i.ready)
          .map((item) => {
            const active = path === item.href || path.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full px-3 py-1.5 transition ${
                    active
                      ? "bg-foreground text-background"
                      : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
