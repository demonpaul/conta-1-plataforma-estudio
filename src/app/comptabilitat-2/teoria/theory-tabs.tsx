import Link from "next/link";

const TABS = [
  { href: "/comptabilitat-2/teoria", label: "Apunts" },
  { href: "/comptabilitat-2/teoria/videos", label: "Vídeos" },
] as const;

/** Les dues parts de la teoria: apunts i vídeos. */
export function TheoryTabs({ current }: { current: (typeof TABS)[number]["label"] }) {
  return (
    <nav
      aria-label="Parts de la teoria"
      className="mt-5 inline-flex rounded-full border border-line p-1"
    >
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.label === current ? "page" : undefined}
          className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${
            t.label === current
              ? "bg-foreground text-background"
              : "text-muted hover:text-foreground"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
