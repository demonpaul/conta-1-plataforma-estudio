import type { Metadata } from "next";
import { TheoryTabs } from "@/components/theory-tabs";
import { VideoLibrary } from "@/components/video-library";
import { TEMES } from "@/lib/content/c2/temes";
import { VIDEOS } from "@/lib/content/c2/videos";

export const metadata: Metadata = { title: "Vídeos de teoria · Comptabilitat II" };

export default function VideosPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16">
      <header className="pt-8 pb-6">
        <p className="mb-1.5 text-sm font-medium text-muted">Comptabilitat II</p>
        <h1 className="display text-5xl">Teoria</h1>
        <TheoryTabs base="/comptabilitat-2/teoria" current="Vídeos" />
        <p className="mt-4 text-muted">
          Tot el temari en {VIDEOS.length} episodis en castellà, amb subtítols i capítols.
        </p>
      </header>
      <VideoLibrary dir="c2" subtitles episodes={VIDEOS} temes={TEMES} />
    </main>
  );
}
