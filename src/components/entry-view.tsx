import { type Entry, formatAmount } from "@/lib/engine";
import { catalog } from "@/lib/content/accounts";

const name = (code: string) => catalog.get(code)?.name ?? code;

/** Assentament en format d'examen: «import Compte (codi) a Compte (codi) import». */
export function EntryView({ value }: { value: Entry }) {
  const rows = Math.max(value.debit.length, value.credit.length);
  return (
    <>
      {/* Mòbil: primer el deure i després l'haver, una línia per compte. */}
      <ul className="space-y-0.5 text-sm sm:hidden">
        {value.debit.map((l, i) => (
          <li key={`d${i}`} className="flex gap-2">
            <span className="min-w-0 flex-1">
              {name(l.account)} <span className="font-mono text-muted">({l.account})</span>
            </span>
            <span className="font-mono tabular-nums">{formatAmount(l.amount)}</span>
          </li>
        ))}
        {value.credit.map((l, i) => (
          <li key={`c${i}`} className="flex gap-2 pl-5">
            <span className="min-w-0 flex-1">
              <span className="text-muted">a </span>
              {name(l.account)} <span className="font-mono text-muted">({l.account})</span>
            </span>
            <span className="font-mono tabular-nums">{formatAmount(l.amount)}</span>
          </li>
        ))}
      </ul>
      <table className="hidden w-full border-collapse text-left text-sm sm:table">
        <caption className="sr-only">Assentament</caption>
        <thead className="sr-only">
          <tr>
            <th>Deure, import</th>
            <th>Deure, compte</th>
            <th>Haver, compte</th>
            <th>Haver, import</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => {
            const d = value.debit[i];
            const c = value.credit[i];
            return (
              <tr key={i} className="align-top">
                <td className="w-20 py-0.5 pr-2 text-right font-mono tabular-nums">
                  {d ? formatAmount(d.amount) : ""}
                </td>
                <td className="py-0.5 pr-3">
                  {d && (
                    <>
                      {name(d.account)} <span className="font-mono text-muted">({d.account})</span>
                    </>
                  )}
                </td>
                <td className="py-0.5 pr-2">
                  {c && (
                    <>
                      <span className="text-muted">a </span>
                      {name(c.account)} <span className="font-mono text-muted">({c.account})</span>
                    </>
                  )}
                </td>
                <td className="w-20 py-0.5 text-right font-mono tabular-nums">
                  {c ? formatAmount(c.amount) : ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
