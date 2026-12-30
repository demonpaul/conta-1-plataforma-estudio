import { type Rng, type Template, randInt, shuffle } from "@/lib/engine";

/**
 * Tria `n` preguntes (ids `plantilla#llavor`) dels temes escollits.
 * Reparteix les plantilles de manera equilibrada i evita repetir la mateixa plantilla dues vegades seguides
 * sempre que n'hi hagi més d'una.
 */
export function pickQuestionIds(
  templates: readonly Template[],
  temes: readonly number[],
  n: number,
  rng: Rng,
): string[] {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`Nombre de preguntes invàlid: ${n}`);
  const pool = templates.filter((t) => temes.includes(t.tema));
  if (pool.length === 0) return [];
  const ids: string[] = [];
  let bag: Template[] = [];
  let last: string | undefined;
  while (ids.length < n) {
    if (bag.length === 0) bag = shuffle(rng, pool);
    let i = bag.findIndex((t) => t.id !== last);
    if (i === -1) i = 0;
    const [t] = bag.splice(i, 1);
    if (!t) break;
    ids.push(`${t.id}#${randInt(rng, 0, 0x7fffffff)}`);
    last = t.id;
  }
  return ids;
}
