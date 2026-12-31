"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SUBJECTS, subjectFromPath } from "@/lib/subjects";

/** Dins d'una assignatura, les seves seccions; a la resta de pàgines, les assignatures. Al mòbil es desplacen. */
export function NavLinks() {
  const path = usePathname();
  const subject = subjectFromPath(path);
  const items = subject
    ? subject.sections.map((s) => ({ href: `${subject.path}/${s.slug}`, label: s.label }))
    : Object.values(SUBJECTS).map((s) => ({ href: s.path, label: s.name }));
  return (
    <>
      {subject && (
        <Link
          href={subject.path}
          className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accent-ink"
        >
          {subject.short}
        </Link>
      )}
      <nav
        aria-label={subject ? "Seccions" : "Assignatures"}
        className="-mx-1 min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [mask-image:linear-gradient(to_right,black_85%,transparent)] md:[mask-image:none]"
      >
        <ul className="flex w-max gap-1 px-1 text-sm">
          {items.map((item) => {
            const active = path === item.href || path.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full px-2.5 py-1.5 transition ${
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
    </>
  );
}
