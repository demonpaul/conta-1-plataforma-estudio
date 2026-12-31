import type { Metadata } from "next";
import { SubjectHome } from "@/components/subject-home";
import { bank } from "@/lib/content/c2/bank";
import { TEMES } from "@/lib/content/c2/temes";
import { VIDEOS } from "@/lib/content/c2/videos";

export const metadata: Metadata = { title: "Comptabilitat II" };

export default function Comptabilitat2Page() {
  return (
    <SubjectHome
      subject="c2"
      subtitle={`PGC 2007 · ${TEMES.length} temes · ${bank.templates.length} models · contingut en castellà`}
      intro="Tot el temari: immobilitzat, inversions financeres, existències, fons propis, subvencions, impostos i moneda estrangera."
      cards={[
        {
          slug: "teoria/videos",
          title: "Vídeos",
          text: `El temari explicat en ${VIDEOS.length} episodis, pas a pas i dient d'on surt cada import.`,
          tag: "Per començar",
        },
        {
          slug: "teoria",
          title: "Apunts",
          text: "Models d'assentament, fórmules, exemples resolts i els avisos d'examen.",
          tag: "Per llegir",
        },
        {
          slug: "estudi",
          title: "Estudi",
          text: "Assentaments, càlculs i teoria per temes, amb xifres noves i el perquè de cada opció.",
          tag: "Per temes",
        },
        {
          slug: "examen",
          title: "Simulacre",
          text: "60 preguntes amb el pes de cada tema a l'examen final. Els errors resten 0,25.",
          tag: "Examen complet",
        },
        {
          slug: "fallades",
          title: "Fallades",
          text: "Els models que has fallat, fins que els domines.",
          tag: "Amb sessió",
        },
        {
          slug: "estadistiques",
          title: "Estadístiques",
          text: "Notes, encert per tema i historial del que has fet.",
          tag: "Amb sessió",
        },
      ]}
    />
  );
}
