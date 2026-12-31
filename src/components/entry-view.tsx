import { type AccountNames, type Entry, type Line, formatAmount } from "@/lib/engine";

/** Una línia ja preparada per mostrar. */
export interface EntryLine {
  amount: string;
  code: string;
  name: string;
}

/** Assentament en format d'examen: «import Compte (codi) a Compte (codi) import». */
export function EntryView({ value, catalog }: { value: Entry; catalog: AccountNames }) {
  const toLine = (l: Line): EntryLine => ({
    amount: formatAmount(l.amount),
    code: l.account,
    name: l.name ?? catalog.get(l.account)?.name ?? l.account,
  });
  return <EntryTable debit={value.debit.map(toLine)} credit={value.credit.map(toLine)} />;
}

export function EntryTable({
  debit,
  credit,
}: {
  debit: readonly EntryLine[];
  credit: readonly EntryLine[];
}) {
  const rows = Math.max(debit.length, credit.length);
  return (
    <>
      {/* Mòbil: primer el deure i després l'haver, una línia per compte. */}
      <ul className="space-y-0.5 text-sm sm:hidden">
        {debit.map((l, i) => (
          <li key={`d${i}`} className="flex gap-2">
            <span className="min-w-0 flex-1">
              {l.name} <span className="font-mono text-muted">({l.code})</span>
            </span>
            <span className="font-mono tabular-nums">{l.amount}</span>
          </li>
        ))}
        {credit.map((l, i) => (
          <li key={`c${i}`} className="flex gap-2 pl-5">
            <span className="min-w-0 flex-1">
              <span className="text-muted">a </span>
              {l.name} <span className="font-mono text-muted">({l.code})</span>
            </span>
            <span className="font-mono tabular-nums">{l.amount}</span>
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
            const d = debit[i];
            const c = credit[i];
            return (
              <tr key={i} className="align-top">
                <td className="w-20 py-0.5 pr-2 text-right font-mono tabular-nums">
                  {d ? d.amount : ""}
                </td>
                <td className="py-0.5 pr-3">
                  {d && (
                    <>
                      {d.name} <span className="font-mono text-muted">({d.code})</span>
                    </>
                  )}
                </td>
                <td className="py-0.5 pr-2">
                  {c && (
                    <>
                      <span className="text-muted">a </span>
                      {c.name} <span className="font-mono text-muted">({c.code})</span>
                    </>
                  )}
                </td>
                <td className="w-20 py-0.5 text-right font-mono tabular-nums">
                  {c ? c.amount : ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
