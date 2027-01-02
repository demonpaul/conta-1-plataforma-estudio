export interface Chapter {
  /** Segon en què comença. */
  at: number;
  title: string;
}

export interface Episode {
  n: number;
  title: string;
  /** Com s'anomena a la llista; si no n'hi ha, «Episodi n». */
  label?: string;
  /** Durada en segons. */
  duration: number;
  temes: readonly number[];
  chapters: readonly Chapter[];
}

/** Carpeta dins de `public/videos`. */
export type VideoDir = "c2" | "est";

export const videoFile = (dir: VideoDir, n: number, ext: "mp4" | "vtt" | "jpg") =>
  `/videos/${dir}/episodi-${n}.${ext}`;
