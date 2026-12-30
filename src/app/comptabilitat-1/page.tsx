import type { Metadata } from "next";
import { SubjectHome } from "@/components/subject-home";
import { ACCOUNTS } from "@/lib/content/accounts";
import { templates } from "@/lib/content/bank";
import { TEMES } from "@/lib/content/temes";

export const metadata: Metadata = { title: "Comptabilitat I" };

export default function Comptabilitat1Page() {
  return (
    <SubjectHome
      subject="c1"
      subtitle={`PGC 2007 · ${TEMES.length} temes · ${templates.length} models`}
      intro="Assentaments, classificació del quadre de comptes i PyG i balanç: el que entra a l'examen."
      cards={[
        {
          slug: "classificacio",
          title: "Classificació",
          text: `A, P, PN, I o G. ${ACCOUNTS.length} comptes i una ronda nova cada vegada que hi entres.`,
          tag: "33 % de l'examen",
        },
        {
          slug: "estudi",
          title: "Assentaments",
          text: `${templates.length} models en ${TEMES.length} temes, amb xifres noves i el perquè de cada opció.`,
          tag: "Per temes",
        },
        {
          slug: "examen",
          title: "Simulacre",
          text: "Assentaments, classificació i PyG i balanç, amb nota sobre 10 i correcció.",
          tag: "Examen complet",
        },
        {
          slug: "teoria",
          title: "Teoria",
          text: "Tots els temes seguits, amb exemples en format d'examen i les trampes típiques.",
          tag: "Per llegir",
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
