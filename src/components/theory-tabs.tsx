import Link from "next/link";

/** Les dues parts de la teoria: apunts i vídeos. */
export function TheoryTabs({
  base,
  current,
}: {
  /** Adreça de la teoria de l'assignatura. */
  base: `/${string}/teoria`;
  current: "Apunts" | "Vídeos";
}) {
  const tabs = [
    { href: base, label: "Apunts" },
    { href: `${base}/videos`, label: "Vídeos" },
  ] as const;
  return (
    <nav
      aria-label="Parts de la teoria"
      className="mt-5 inline-flex rounded-full border border-line p-1"
    >
      {tabs.map((t) => (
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
