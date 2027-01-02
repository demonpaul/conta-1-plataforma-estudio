import type { Metadata } from "next";
import { TheoryTabs } from "@/components/theory-tabs";
import { VideoLibrary } from "@/components/video-library";
import { TEMES } from "@/lib/content/est/temes";
import { VIDEOS } from "@/lib/content/est/videos";

export const metadata: Metadata = { title: "Vídeos de teoria · Estadística I" };

export default function VideosPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16">
      <header className="pt-8 pb-6">
        <p className="mb-1.5 text-sm font-medium text-muted">Estadística I</p>
        <h1 className="display text-5xl">Teoria</h1>
        <TheoryTabs base="/estadistica-1/teoria" current="Vídeos" />
        <p className="mt-4 text-muted">
          {VIDEOS.length} vídeos en castellà, amb capítols: l&apos;estratègia d&apos;examen i els{" "}
          {TEMES.length} temes, amb preguntes resoltes.
        </p>
      </header>
      <VideoLibrary dir="est" episodes={VIDEOS} temes={TEMES} />
    </main>
  );
}
