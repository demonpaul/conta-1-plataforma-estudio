"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EntryView } from "@/components/entry-view";
import type { TheorySection } from "@/lib/content/teoria";

/**
 * Tots els temes en una sola pàgina: es llegeixen fent scroll, una pestanya per tema a dalt
 * (sempre visible) marca on ets i permet saltar a qualsevol tema.
 */
export function TheoryReader({ sections }: { sections: readonly TheorySection[] }) {
  const [active, setActive] = useState(sections[0]?.slug ?? "");
  const [progress, setProgress] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);

  // Tema actiu: el darrer títol que ha passat per sota de les pestanyes.
  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.slug))
      .filter((e): e is HTMLElement => e !== null);
    const onScroll = () => {
      const offset = 140;
      let current = els[0]?.id ?? "";
      for (const el of els) if (el.getBoundingClientRect().top - offset <= 0) current = el.id;
      setActive(current);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  // La pestanya activa sempre visible a la barra (al mòbil es desplaça).
  useEffect(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    tab?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const go = (slug: string) => {
    document.getElementById(slug)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${slug}`);
  };

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 border-b border-line bg-background/80 px-4 backdrop-blur-xl">
        <div
          ref={tabsRef}
          role="tablist"
          aria-label="Temes"
          className="flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]"
        >
          {sections.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              role="tab"
              data-slug={s.slug}
              aria-selected={active === s.slug}
              aria-controls={s.slug}
              onClick={() => go(s.slug)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition ${
                active === s.slug
                  ? "bg-accent font-semibold text-accent-ink"
                  : "text-muted hover:bg-surface hover:text-foreground"
              }`}
            >
              <span className="mr-1 tabular-nums opacity-60">{i === 0 ? "★" : i}</span>
              {s.title}
            </button>
          ))}
        </div>
        <div className="h-0.5 bg-transparent" aria-hidden>
          <div
            className="h-full bg-accent transition-[width] duration-150"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-8 space-y-10">
        {sections.map((s, i) => {
          const next = sections[i + 1];
          return (
            <article
              key={s.slug}
              id={s.slug}
              role="tabpanel"
              aria-label={s.title}
              className="card scroll-mt-32 p-6 sm:p-8"
            >
              <p className="text-xs font-semibold tracking-wider text-muted uppercase">
                {i === 0 ? "Mètode" : `Tema ${s.tema ?? i}`}
              </p>
              <h2 className="display mt-1 text-4xl sm:text-5xl">{s.title}</h2>
              <p className="mt-4 text-lg">{s.summary}</p>

              <ul className="mt-5 space-y-2">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      aria-hidden
                    />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>

              {s.table && (
                <div className="mt-6 overflow-x-auto rounded-xl border border-line">
                  <table className="w-full text-sm">
                    <thead className="bg-surface text-left">
                      <tr>
                        {s.table.head.map((h) => (
                          <th key={h} className="p-2.5 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {s.table.rows.map((r) => (
                        <tr key={r[0]}>
                          {r.map((c, j) => (
                            <td
                              key={j}
                              className={`p-2.5 ${j === 1 ? "font-semibold whitespace-nowrap" : ""}`}
                            >
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {s.examples && s.examples.length > 0 && (
                <>
                  <h3 className="mt-8 text-sm font-semibold tracking-wider text-muted uppercase">
                    Exemples
                  </h3>
                  <div className="mt-3 grid gap-3">
                    {s.examples.map((ex) => (
                      <figure
                        key={ex.title}
                        className="rounded-xl border border-line bg-background/60 p-4"
                      >
                        <figcaption className="mb-2 text-sm font-medium">{ex.title}</figcaption>
                        <div className="overflow-x-auto">
                          <EntryView value={ex.entry} />
                        </div>
                      </figure>
                    ))}
                  </div>
                </>
              )}

              {s.traps && s.traps.length > 0 && (
                <div className="mt-6 rounded-xl border border-bad/30 bg-bad-bg p-4 text-sm">
                  <p className="font-semibold text-bad">Compte amb això</p>
                  <ul className="mt-2 space-y-1.5">
                    {s.traps.map((t) => (
                      <li key={t} className="flex gap-2">
                        <span aria-hidden>⚠</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <Link
                  href={s.slug === "classificacio" ? "/classificacio" : "/estudi"}
                  className="btn btn-ghost"
                >
                  {s.slug === "classificacio"
                    ? "Practica la classificació"
                    : "Practica aquest tema"}
                </Link>
                {next && (
                  <button type="button" onClick={() => go(next.slug)} className="btn btn-primary">
                    Següent: {next.title} ↓
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
