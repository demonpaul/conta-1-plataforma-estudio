import { type Rng, pick, randInt, round2, shuffle } from "@/lib/engine";

/** Un saldo del balanç de comprovació: sempre positiu, amb el signe natural del compte. */
export interface Saldo {
  code: string;
  amount: number;
  /** Saldo deutor (D) o creditor (H). */
  side: "D" | "H";
}

export type PygKey = "resultat" | "anc" | "ac" | "pn" | "pnc" | "pc";

export const PYG_QUESTIONS: ReadonlyArray<{ key: PygKey; label: string; hint: string }> = [
  {
    key: "resultat",
    label: "Resultat de l'exercici",
    hint: "Ingressos − despeses. Si és pèrdua, escriu-lo en negatiu.",
  },
  {
    key: "anc",
    label: "Total actiu no corrent",
    hint: "Immobilitzat net d'amortitzacions i deterioraments.",
  },
  {
    key: "ac",
    label: "Total actiu corrent",
    hint: "Existències, deutors, inversions a curt termini i tresoreria.",
  },
  {
    key: "pn",
    label: "Total patrimoni net",
    hint: "Capital, reserves i resultat de l'exercici, menys els correctors.",
  },
  { key: "pnc", label: "Total passiu no corrent", hint: "Deutes a llarg termini." },
  { key: "pc", label: "Total passiu corrent", hint: "Deutes a curt termini." },
];

export interface PygExercise {
  saldos: Saldo[];
  answers: Record<PygKey, number>;
  /** Quins comptes formen cada total, amb el signe amb què hi entren (per mostrar la solució). */
  breakdown: Record<PygKey, Array<{ code: string; amount: number }>>;
}

const amt = (r: Rng, min: number, max: number, step = 100) =>
  randInt(r, Math.ceil(min / step), Math.floor(max / step)) * step;

/**
 * Genera l'exercici de saldos, PyG i balanç: un balanç de comprovació abans de regularitzar
 * que quadra (actiu = patrimoni net + passiu, amb el resultat inclòs al PN).
 */
export function generatePygExercise(r: Rng): PygExercise {
  const br: PygExercise["breakdown"] = { resultat: [], anc: [], ac: [], pn: [], pnc: [], pc: [] };
  const saldos: Saldo[] = [];
  const add = (key: PygKey, code: string, amount: number, sign: 1 | -1 = 1) => {
    const side: Saldo["side"] =
      key === "resultat"
        ? sign < 0
          ? "D"
          : "H"
        : key === "anc" || key === "ac"
          ? sign > 0
            ? "D"
            : "H"
          : "H";
    saldos.push({ code, amount, side });
    br[key].push({ code, amount: sign * amount });
  };

  // ── PyG
  const vendes = amt(r, 80000, 250000, 1000);
  add("resultat", "700", vendes);
  if (r() < 0.6) add("resultat", "708", amt(r, 1000, 6000), -1);
  if (r() < 0.5) add("resultat", pick(r, ["752", "769"]), amt(r, 1000, 8000));
  const compres = round2(vendes * (0.35 + r() * 0.2));
  add("resultat", "600", round2(Math.round(compres / 100) * 100), -1);
  if (r() < 0.5) add("resultat", "606", amt(r, 500, 3000));
  for (const code of shuffle(r, ["621", "625", "628", "640", "642", "662"]).slice(0, 4)) {
    add("resultat", code, amt(r, 3000, 25000), -1);
  }

  // ── Actiu no corrent
  const immob = shuffle(r, ["206", "211", "213", "216", "217", "218"]).slice(0, 3);
  let brutMaterial = 0;
  for (const code of immob) {
    const v = amt(r, 10000, 90000, 1000);
    add("anc", code, v);
    if (code !== "206") brutMaterial += v;
  }
  if (r() < 0.6) add("anc", "210", amt(r, 20000, 80000, 1000));
  const amortAnual = Math.max(1000, Math.round((brutMaterial * 0.1) / 100) * 100);
  const amortAcum = amortAnual + amt(r, 0, Math.max(1000, brutMaterial * 0.3), 1000);
  add("anc", "281", Math.min(amortAcum, brutMaterial - 1000), -1);
  add("resultat", "681", amortAnual, -1);
  if (r() < 0.4) add("anc", "260", amt(r, 1000, 6000, 500));

  // ── Existències finals ja comptabilitzades; la variació queda al 610 (deutora o creditora)
  const ef = amt(r, 5000, 40000);
  add("ac", "300", ef);
  const variacio = amt(r, 500, 6000);
  const varDeutora = r() < 0.5; // EI > EF → despesa
  add("resultat", "610", variacio, varDeutora ? -1 : 1);

  // ── Actiu corrent
  add("ac", "430", amt(r, 5000, 40000));
  if (r() < 0.5) add("ac", "4310", amt(r, 2000, 15000));
  if (r() < 0.5) add("ac", "540", amt(r, 2000, 20000));
  if (r() < 0.4) add("ac", "480", amt(r, 500, 3000));
  add("ac", "570", amt(r, 500, 5000));
  add("ac", "572", amt(r, 10000, 60000));

  // ── Passiu
  add("pnc", "170", amt(r, 10000, 80000, 1000));
  if (r() < 0.4) add("pnc", "173", amt(r, 5000, 20000, 1000));
  add("pc", "400", amt(r, 5000, 40000));
  add("pc", "5200", amt(r, 2000, 15000));
  add("pc", pick(r, ["4750", "476"]), amt(r, 1000, 8000));
  if (r() < 0.4) add("pc", "523", amt(r, 2000, 10000));
  if (r() < 0.3) add("pc", "485", amt(r, 500, 3000));

  const sum = (k: PygKey) => round2(br[k].reduce((s, l) => s + l.amount, 0));
  const resultat = sum("resultat");

  // ── Patrimoni net: el capital quadra el balanç
  const reserves: Array<[string, number]> = [["112", amt(r, 2000, 15000)]];
  if (r() < 0.6) reserves.push(["113", amt(r, 2000, 30000)]);
  const actiu = round2(sum("anc") + sum("ac"));
  const passiu = round2(sum("pnc") + sum("pc"));
  let pnSenseCapital = resultat + reserves.reduce((s, [, v]) => s + v, 0);
  let capital = round2(actiu - passiu - pnSenseCapital);
  // Si no hi ha marge per a un capital raonable, afegim tresoreria (i, per tant, actiu).
  if (capital < 3000) {
    const extra = Math.ceil((3000 - capital + 20000) / 100) * 100;
    const banc = saldos.find((s) => s.code === "572");
    const linia = br.ac.find((l) => l.code === "572");
    if (banc && linia) {
      banc.amount = round2(banc.amount + extra);
      linia.amount = banc.amount;
    }
    capital = round2(capital + extra);
  }
  add("pn", "100", capital);
  for (const [code, v] of reserves) add("pn", code, v);
  br.pn.push({ code: "129", amount: resultat });
  pnSenseCapital = round2(sum("pn"));

  return {
    saldos,
    answers: {
      resultat,
      anc: sum("anc"),
      ac: sum("ac"),
      pn: pnSenseCapital,
      pnc: sum("pnc"),
      pc: sum("pc"),
    },
    breakdown: br,
  };
}

/** Converteix el que escriu l'estudiant («12.345,67», «-1500», «1 200») en número. */
export function parseAmountInput(raw: string): number | null {
  const s = raw
    .trim()
    .replace(/\s|€/g, "")
    .replace(/\u2212/g, "-");
  if (!s) return null;
  // Format català: punts de milers i coma decimal.
  const normalized = s.includes(",")
    ? s.replace(/\./g, "").replace(",", ".")
    : s.replace(/\.(?=\d{3}(\D|$))/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  return round2(Number(normalized));
}
