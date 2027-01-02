"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Tema } from "@/lib/content/temes";
import { type Episode, type VideoDir, videoFile } from "@/lib/content/videos";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const labelOf = (e: Episode) => e.label ?? `Episodi ${e.n}`;

export function VideoLibrary({
  dir,
  subtitles = false,
  episodes,
  temes,
}: {
  dir: VideoDir;
  /** Si cada episodi té el seu fitxer de subtítols. */
  subtitles?: boolean;
  episodes: readonly Episode[];
  temes: readonly Tema[];
}) {
  const [n, setN] = useState(episodes[0]?.n ?? 1);
  const [time, setTime] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const ep = episodes.find((e) => e.n === n);
  if (!ep) return null;

  const chapter = ep.chapters.findLastIndex((c) => c.at <= time + 0.25);

  const open = (episode: number) => {
    setN(episode);
    setTime(0);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const jump = (at: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = at;
    setTime(at);
    void v.play().catch(() => undefined);
  };

  return (
    <div ref={top} className="scroll-mt-20">
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          <video
            key={ep.n}
            ref={video}
            controls
            playsInline
            preload="metadata"
            poster={videoFile(dir, ep.n, "jpg")}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            className="aspect-video w-full rounded-2xl bg-black"
            aria-label={`${labelOf(ep)}: ${ep.title}`}
          >
            <source src={videoFile(dir, ep.n, "mp4")} type="video/mp4" />
            {subtitles && (
              <track
                kind="subtitles"
                src={videoFile(dir, ep.n, "vtt")}
                srcLang="es"
                label="Español"
              />
            )}
          </video>
          <p className="mt-4 text-sm text-muted">
            {labelOf(ep)} · {clock(ep.duration)}
          </p>
          <h2 className="mt-1 text-2xl font-semibold" lang="es">
            {ep.title}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs" lang="es">
            {ep.temes.map((t) => (
              <li key={t} className="rounded-full border border-line px-2.5 py-1">
                {t}. {temes.find((x) => x.n === t)?.title}
              </li>
            ))}
          </ul>
        </div>
        <section
          aria-label="Capítols"
          className="card min-w-0 p-3 lg:max-h-[30rem] lg:overflow-y-auto"
        >
          <h3 className="px-2 pt-1 pb-2 text-sm font-semibold">Capítols</h3>
          <ol className="max-h-72 overflow-y-auto lg:max-h-none" lang="es">
            {ep.chapters.map((c, i) => (
              <li key={c.at}>
                <button
                  type="button"
                  onClick={() => jump(c.at)}
                  aria-current={i === chapter ? "true" : undefined}
                  className={`flex w-full gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                    i === chapter ? "bg-accent text-accent-ink" : "hover:bg-surface"
                  }`}
                >
                  <span className="w-10 shrink-0 text-right font-mono text-xs leading-5 tabular-nums opacity-70">
                    {clock(c.at)}
                  </span>
                  <span>{c.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <h2 className="mt-12 text-lg font-semibold">Tots els vídeos</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {episodes.map((e) => (
          <li key={e.n}>
            <button
              type="button"
              onClick={() => open(e.n)}
              aria-pressed={e.n === n}
              className={`card card-hover flex h-full w-full flex-col overflow-hidden text-left ${
                e.n === n ? "ring-2 ring-accent" : ""
              }`}
            >
              <span className="relative block aspect-video w-full">
                <Image
                  src={videoFile(dir, e.n, "jpg")}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 20rem, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-xs text-white">
                  {clock(e.duration)}
                </span>
              </span>
              <span className="block p-4">
                <span className="block text-xs text-muted">{labelOf(e)}</span>
                <span className="mt-0.5 block font-semibold" lang="es">
                  {e.title}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
