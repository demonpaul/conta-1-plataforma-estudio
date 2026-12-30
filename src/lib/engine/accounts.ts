/** Classificació d'una partida: Actiu, Passiu, Patrimoni net, Ingrés o Despesa (G). */
export type AccountClass = "A" | "P" | "PN" | "I" | "G";

export const ACCOUNT_CLASSES: readonly AccountClass[] = ["A", "P", "PN", "I", "G"];

export interface Account {
  /** Codi del PGC, p. ex. "572". */
  code: string;
  /** Nom tal com surt a l'examen. */
  name: string;
  /** Classificació de la partida. */
  cls: AccountClass;
  /**
   * Compte corrector: resta dins de la seva massa (amortització acumulada i deterioraments, A en negatiu;
   * accions pròpies o resultats negatius, PN en negatiu; descomptes i devolucions, menys despesa o menys ingrés).
   */
  contra?: boolean;
  /** Pista breu que s'ensenya en corregir (sobretot per als comptes trampa). */
  note?: string;
}

/** El mínim que cal d'un quadre de comptes: saber si un codi existeix i com es diu. */
export type AccountNames = ReadonlyMap<string, { readonly code: string; readonly name: string }>;

export type AccountCatalog = ReadonlyMap<string, Account>;

/** Crea un catàleg i comprova que no hi hagi codis repetits ni buits. */
export function createCatalog(accounts: readonly Account[]): AccountCatalog {
  const map = new Map<string, Account>();
  for (const acc of accounts) {
    if (!/^\d{2,5}$/.test(acc.code)) throw new Error(`Codi de compte invàlid: "${acc.code}"`);
    if (!acc.name.trim()) throw new Error(`Compte ${acc.code} sense nom`);
    if (map.has(acc.code)) throw new Error(`Compte repetit: ${acc.code}`);
    map.set(acc.code, acc);
  }
  return map;
}

/** "Bancs c/c (572)", com a l'examen. */
export function accountLabel(catalog: AccountNames, code: string): string {
  const acc = catalog.get(code);
  if (!acc) throw new Error(`Compte desconegut: ${code}`);
  return `${acc.name} (${acc.code})`;
}
