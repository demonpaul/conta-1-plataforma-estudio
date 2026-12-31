import type { TestExamSpec } from "@/lib/exam/test-exam";
import type { Tema } from "../temes";

/** Els 16 temes del pla docent de Comptabilitat II, amb els títols en castellà dels apunts. */
export const TEMES: readonly Tema[] = [
  {
    n: 1,
    title: "Contabilidad financiera: introducción metodológica",
    covers: "Normalización, NIIF y objetivo de la información",
  },
  {
    n: 2,
    title: "Reforma contable en la legislación mercantil",
    covers: "Cuentas anuales, PGC y Código de Comercio",
  },
  {
    n: 3,
    title: "Marco conceptual de la contabilidad",
    covers: "Imagen fiel, principios, elementos y valoración",
  },
  {
    n: 4,
    title: "El inmovilizado material",
    covers: "Permutas, leasing, amortización, deterioro y venta",
  },
  {
    n: 5,
    title: "El inmovilizado intangible",
    covers: "Patentes, concesiones, traspasos, I+D y fondo de comercio",
  },
  {
    n: 6,
    title: "Las inversiones financieras",
    covers: "Valor razonable, coste y coste amortizado",
  },
  { n: 7, title: "Las existencias", covers: "Compras, descuentos, variación y deterioro" },
  {
    n: 8,
    title: "Deudores comerciales y otros deudores",
    covers: "Efectos comerciales, factoring e insolvencias",
  },
  {
    n: 9,
    title: "La financiación básica (fondos propios)",
    covers: "Constitución, ampliación, acciones propias y dividendos",
  },
  {
    n: 10,
    title: "Subvenciones, donaciones y legados",
    covers: "Subvenciones de capital, de explotación y donaciones",
  },
  { n: 11, title: "Provisiones", covers: "Dotación, actualización, aplicación y exceso" },
  {
    n: 12,
    title: "La financiación ajena",
    covers: "Préstamos y clasificación a corto y largo plazo",
  },
  {
    n: 13,
    title: "Ingresos por ventas y prestación de servicios",
    covers: "Ventas, servicios y periodificaciones",
  },
  { n: 14, title: "El impuesto sobre sociedades", covers: "Impuesto corriente y diferido" },
  {
    n: 15,
    title: "El impuesto sobre el valor añadido",
    covers: "Liquidación, operaciones intracomunitarias y prorrata",
  },
  {
    n: 16,
    title: "Transacciones en moneda extranjera",
    covers: "Partidas monetarias y no monetarias",
  },
];

/** Preguntes de cada tema en un simulacre de 60, segons el pes que tenien a l'examen final de 2024. */
export const EXAM_DIST: Readonly<Record<number, number>> = {
  1: 1,
  2: 1,
  3: 2,
  4: 10,
  5: 7,
  6: 5,
  7: 4,
  8: 2,
  9: 7,
  10: 5,
  11: 3,
  12: 1,
  13: 2,
  14: 4,
  15: 3,
  16: 3,
};

/** Un error resta 0,25; les preguntes en blanc no resten. */
export const EXAM_SPEC: TestExamSpec = { dist: EXAM_DIST, penalty: 0.25 };
