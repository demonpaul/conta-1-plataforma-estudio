export interface Tema {
  n: number;
  title: string;
  /** Models del dossier que cobreix. */
  covers: string;
}

/** Temes de pràctica: els 27 models del dossier de Comptabilitat I agrupats en 10 blocs. */
export const TEMES: readonly Tema[] = [
  {
    n: 1,
    title: "Compres i vendes amb IVA",
    covers: "Compres, vendes, descomptes, devolucions, ràpels, envasos i bestretes",
  },
  { n: 2, title: "Existències", covers: "Variació d'existències i deteriorament" },
  {
    n: 3,
    title: "IVA i impost sobre societats",
    covers: "Autoliquidació d'IVA i impost sobre beneficis",
  },
  {
    n: 4,
    title: "Clients, efectes i factoring",
    covers: "Dubtós cobrament, incobrables, efectes comercials i descompte",
  },
  { n: 5, title: "Nòmines i periodificacions", covers: "Nòmines, despeses i ingressos anticipats" },
  { n: 6, title: "Immobilitzat", covers: "Alta, amortització, deteriorament i venda" },
  { n: 7, title: "Patrimoni net", covers: "Constitució, desemborsaments i aplicació del resultat" },
  {
    n: 8,
    title: "Inversions financeres",
    covers: "Accions, dividends, crèdits concedits i fiances",
  },
  { n: 9, title: "Finançament aliè", covers: "Préstecs rebuts i reclassificació a curt termini" },
  { n: 10, title: "Tancament", covers: "Regularització de despeses i ingressos" },
];
