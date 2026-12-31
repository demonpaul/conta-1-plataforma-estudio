import type { Figure } from "@/lib/engine";

export function FigureView({ figure: f }: { figure: Figure }) {
  if (f.kind === "text")
    return (
      <pre className="my-3 overflow-x-auto rounded-xl border border-line bg-surface p-4 font-mono text-xs leading-relaxed">
        {f.text}
      </pre>
    );
  if (f.kind === "table")
    return (
      <div className="my-3 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-surface">
            <tr>
              {f.head.map((h, i) => (
                <th key={i} className={`p-2.5 font-medium ${i ? "text-right" : "text-left"}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {f.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={`p-2.5 ${j ? "text-right" : "text-left"}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  return <Boxplot {...f} />;
}

function Boxplot({ min, q1, median, q3, max, outliers }: Extract<Figure, { kind: "boxplot" }>) {
  const lo = Math.min(min, ...outliers);
  const hi = Math.max(max, ...outliers);
  const x = (v: number) => 20 + ((v - lo) / (hi - lo)) * 360;
  // Escala rodona amb unes 6 marques.
  const raw = (hi - lo) / 6;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(t);
  return (
    <svg
      viewBox="0 0 400 110"
      className="my-3 w-full max-w-xl rounded-xl border border-line bg-surface"
      role="img"
      aria-label={`Diagrama de caixa: mínim ${min}, Q1 ${q1}, mediana ${median}, Q3 ${q3}, màxim ${max}${outliers.length ? `, atípics ${outliers.join(", ")}` : ""}`}
    >
      <g stroke="currentColor" strokeWidth="1.5" fill="none">
        <path d={`M${x(min)} 40H${x(q1)}M${x(q3)} 40H${x(max)}M${x(min)} 30V50M${x(max)} 30V50`} />
        <rect x={x(q1)} y="20" width={x(q3) - x(q1)} height="40" className="fill-accent/30" />
        <path d={`M${x(median)} 20V60`} strokeWidth="3" />
        {outliers.map((o) => (
          <circle key={o} cx={x(o)} cy="40" r="3" />
        ))}
        <path d="M20 80H380" strokeWidth="1" opacity=".5" />
        {ticks.map((t) => (
          <path key={t} d={`M${x(t)} 77V83`} strokeWidth="1" opacity=".5" />
        ))}
      </g>
      <g fill="currentColor" fontSize="10" textAnchor="middle">
        {ticks.map((t) => (
          <text key={t} x={x(t)} y="97">
            {t}
          </text>
        ))}
      </g>
    </svg>
  );
}
