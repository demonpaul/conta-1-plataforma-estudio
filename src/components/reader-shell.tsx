"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

export interface ReaderTab {
  /** Id de l'element de la pàgina on comença l'apartat. */
  slug: string;
  title: string;
  badge: string;
}

/** Lectura contínua: pestanyes fixes que segueixen el desplaçament i barra de progrés. */
export function ReaderShell({
  tabs,
  children,
}: {
  tabs: readonly ReaderTab[];
  children: ReactNode;
}) {
  const [active, setActive] = useState(tabs[0]?.slug ?? "");
  const [progress, setProgress] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);

  // Tema actiu: el darrer títol que ha passat per sota de les pestanyes.
  useEffect(() => {
    const els = tabs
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
  }, [tabs]);

  // La pestanya activa sempre visible a la barra (al mòbil es desplaça).
  useEffect(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    tab?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const go = (slug: string) => {
    const el = document.getElementById(slug);
    if (!el) return;
    // Animat només si és a prop: en una pàgina llarga, travessar-la sencera marejaria.
    const near = Math.abs(el.getBoundingClientRect().top) < window.innerHeight * 3;
    el.scrollIntoView({ behavior: near ? "smooth" : "auto", block: "start" });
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
          {tabs.map((s) => (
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
              <span className="mr-1 tabular-nums opacity-60">{s.badge}</span>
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

      <div className="mt-8 space-y-10">{children}</div>
    </div>
  );
}
