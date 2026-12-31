/** Assignatures de la plataforma i què ofereix cadascuna. Sense contingut: es pot importar des de qualsevol lloc. */
export type SubjectId = "c1" | "c2" | "est";
export const SUBJECT_IDS = ["c1", "c2", "est"] as const satisfies readonly SubjectId[];

export interface Section {
  /** Segment de la ruta dins de l'assignatura. */
  slug: string;
  label: string;
}

export interface Subject {
  id: SubjectId;
  /** Ruta base, p. ex. "/comptabilitat-1". */
  path: `/${string}`;
  name: string;
  short: string;
  /** Prefix dels ids de plantilla. Buit a Comptabilitat I, que és anterior a tenir més d'una assignatura. */
  prefix: string;
  sections: readonly Section[];
}

export const SUBJECTS: Readonly<Record<SubjectId, Subject>> = {
  c1: {
    id: "c1",
    path: "/comptabilitat-1",
    name: "Comptabilitat I",
    short: "Conta I",
    prefix: "",
    sections: [
      { slug: "classificacio", label: "Classificació" },
      { slug: "estudi", label: "Estudi" },
      { slug: "examen", label: "Examen" },
      { slug: "fallades", label: "Fallades" },
      { slug: "teoria", label: "Teoria" },
      { slug: "estadistiques", label: "Estadístiques" },
    ],
  },
  c2: {
    id: "c2",
    path: "/comptabilitat-2",
    name: "Comptabilitat II",
    short: "Conta II",
    prefix: "c2_",
    sections: [
      { slug: "estudi", label: "Estudi" },
      { slug: "examen", label: "Examen" },
      { slug: "fallades", label: "Fallades" },
      { slug: "teoria", label: "Teoria" },
      { slug: "estadistiques", label: "Estadístiques" },
    ],
  },
  est: {
    id: "est",
    path: "/estadistica-1",
    name: "Estadística I",
    short: "Estadística",
    prefix: "est_",
    sections: [
      { slug: "estudi", label: "Estudi" },
      { slug: "examen", label: "Examen" },
      { slug: "anteriors", label: "Exàmens anteriors" },
      { slug: "fallades", label: "Fallades" },
      { slug: "teoria", label: "Teoria" },
      { slug: "estadistiques", label: "El meu progrés" },
    ],
  },
};

/** Assignatura d'una ruta, o null si la pàgina és comuna (inici, entrar, configuració). */
export function subjectFromPath(path: string): Subject | null {
  return (
    Object.values(SUBJECTS).find((s) => path === s.path || path.startsWith(`${s.path}/`)) ?? null
  );
}

/** Assignatura a què pertany una plantilla, segons el prefix del seu id. */
export function subjectOfTemplate(templateId: string): SubjectId {
  return (
    Object.values(SUBJECTS).find((s) => s.prefix && templateId.startsWith(s.prefix))?.id ?? "c1"
  );
}

/** Patrons SQL (LIKE) dels prefixos: el guió baix s'escapa perquè no faci de comodí. */
export const prefixPattern = (s: Subject): string => `${s.prefix.replaceAll("_", "\\_")}%`;
