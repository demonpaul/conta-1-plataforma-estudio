import type { TestExamSpec } from "@/lib/exam/test-exam";
import type { Tema } from "../temes";
import { PAST_EXAMS } from "./passats";

/** Temari d'Estadística I, amb els títols en castellà dels apunts. */
export const TEMES: readonly Tema[] = [
  { n: 1, title: "Concepto y tipos de datos", covers: "Población, muestra y tipos de variable" },
  { n: 2, title: "Frecuencias y gráficos", covers: "Tablas, tallo y hojas, escalera e histograma" },
  {
    n: 3,
    title: "Medidas de una variable",
    covers: "Posición, dispersión, CV, Z y diagrama de caja",
  },
  { n: 4, title: "Dos variables y regresión", covers: "Tablas conjuntas, covarianza, recta y R²" },
  { n: 5, title: "Probabilidad", covers: "Unión, condicionada, probabilidad total y Bayes" },
  { n: 6, title: "Variable aleatoria", covers: "Cuantía, densidad, esperanza y varianza" },
  { n: 7, title: "Binomial y normal", covers: "Tipificar, tabla N(0, 1) y problema inverso" },
];

/** 18 preguntes; un error resta 0,33. El repartiment s'acosta al dels exàmens de 2013 a 2015. */
export const EXAM_SPEC: TestExamSpec = {
  dist: { 1: 1, 2: 2, 3: 4, 4: 5, 5: 2, 6: 2, 7: 2 },
  penalty: 0.33,
};

export const pastExamSpec = (id: string): TestExamSpec | null => {
  const e = PAST_EXAMS.find((x) => x.id === id);
  return e ? { fixed: e.templates, penalty: EXAM_SPEC.penalty } : null;
};
