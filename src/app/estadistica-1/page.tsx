import type { Metadata } from "next";
import { SubjectHome } from "@/components/subject-home";
import { studyTemplates } from "@/lib/content/est/bank";
import { PAST_EXAMS } from "@/lib/content/est/passats";
import { TEMES } from "@/lib/content/est/temes";
import { VIDEOS } from "@/lib/content/est/videos";

export const metadata: Metadata = { title: "Estadística I" };

export default function Estadistica1Page() {
  return (
    <SubjectHome
      subject="est"
      subtitle={`${TEMES.length} temes · ${studyTemplates.length} models · contingut en castellà`}
      intro="De les taules de freqüències a la normal: problemes amb dades noves, resolts pas a pas."
      cards={[
        {
          slug: "teoria/videos",
          title: "Vídeos",
          text: `${VIDEOS.length} vídeos: l'estratègia d'examen i cada tema, amb preguntes resoltes pas a pas.`,
          tag: "Per començar",
        },
        {
          slug: "teoria",
          title: "Apunts",
          text: "Fórmules, exemples, trampes típiques i la taula de la N(0, 1).",
          tag: "Per llegir",
        },
        {
          slug: "estudi",
          title: "Estudi",
          text: "Problemes i teoria per temes, amb xifres noves i el perquè de cada opció.",
          tag: "Per temes",
        },
        {
          slug: "examen",
          title: "Simulacre",
          text: "18 preguntes noves cada vegada. Els errors resten 0,33.",
          tag: "Examen complet",
        },
        {
          slug: "anteriors",
          title: "Exàmens anteriors",
          text: `${PAST_EXAMS.length} exàmens d'altres anys, amb correcció i explicació.`,
          tag: "Reals",
        },
        {
          slug: "fallades",
          title: "Fallades",
          text: "Els models que has fallat, fins que els domines.",
          tag: "Amb sessió",
        },
        {
          slug: "estadistiques",
          title: "El meu progrés",
          text: "Notes, encert per tema i historial del que has fet.",
          tag: "Amb sessió",
        },
      ]}
    />
  );
}
