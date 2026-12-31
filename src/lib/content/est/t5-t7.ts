/** Banc de preguntes d'Estadística I · temes 5 a 7. Contingut en castellà. */
import { R, type Rng, comb, createCollector, n, pct, phi, pick, shuffle, sum } from "./helpers";

const { T, TH, templates } = createCollector();
export { templates };

// ───────────── Tema 5 ─────────────
T("solo_uno", 5, (r) => {
  const a = R(r, 40, 80, 5) / 100;
  const b = R(r, 40, 80, 5) / 100;
  const lo = Math.max(0, a + b - 1);
  const i = R(r, Math.ceil(lo * 20 - 1e-9) + 1, Math.floor(Math.min(a, b) * 20 + 1e-9) - 1) / 20;
  if (i <= lo || i >= Math.min(a, b)) return null;
  return {
    ctx: `En una ciudad, el ${pct(a)} de los hogares tiene coche, el ${pct(b)} tiene bicicleta y el ${pct(i)} tiene ambas cosas.`,
    q: "¿Cuál es la probabilidad de que un hogar tenga solo una de las dos?",
    ok: n(a + b - 2 * i),
    why: "Se quita la intersección de cada suceso, así que se resta dos veces.",
    wrong: [
      [n(a + b - i), "Es la probabilidad de tener al menos una."],
      [n(1 - (a + b - i)), "Es la probabilidad de no tener ninguna."],
      [n(i), "Es la probabilidad de tener ambas."],
      [n(a - i), "Es la de tener solo coche."],
    ],
    formula: "P(solo uno) = P(A) + P(B) − 2·P(A∩B)",
    steps: [`${n(a)} + ${n(b)} − 2·${n(i)} = ${n(a + b - 2 * i)}`],
  };
});

T("ninguno", 5, (r) => {
  const a = R(r, 15, 45, 5) / 100;
  const b = R(r, 15, 45, 5) / 100;
  const ind = r() < 0.5;
  const pi = (1 - a) * (1 - b);
  const pe = 1 - a - b;
  return {
    ctx: `P(A) = ${n(a)} y P(B) = ${n(b)}. A y B son ${ind ? "independientes" : "incompatibles"}.`,
    q: "¿Cuál es la probabilidad de que no ocurra ninguno de los dos?",
    ok: n(ind ? pi : pe),
    why: ind
      ? "Con independencia, también lo son los contrarios: se multiplican."
      : "Al ser incompatibles, P(A∩B) = 0 y la unión es la suma.",
    wrong: [
      [
        n(ind ? pe : pi),
        ind
          ? "Sería el resultado si fueran incompatibles."
          : "Sería el resultado si fueran independientes.",
      ],
      [n(ind ? 1 - pi : 1 - pe), "Es la probabilidad de que ocurra al menos uno."],
      [n(a * b), "Es la probabilidad de que ocurran los dos, si son independientes."],
      [n(1 - a * b), "Es la de que no ocurran los dos a la vez, si son independientes."],
    ],
    formula: ind ? "P(Ā∩B̄) = (1 − P(A))·(1 − P(B))" : "P(Ā∩B̄) = 1 − P(A) − P(B)",
  };
});

const ESCENAS = [
  {
    todos: "De los paquetes de una empresa",
    cada: "Se pierden",
    via: ["ferrocarril", "carretera", "avión"],
    reparto: "se envía por",
    uno: "un paquete elegido al azar se pierda",
    dado: "Un paquete se ha perdido.",
    fue: "se enviara por",
  },
  {
    todos: "De las piezas de una fábrica",
    cada: "Salen defectuosas",
    via: ["la máquina A", "la máquina B", "la máquina C"],
    reparto: "lo fabrica",
    uno: "una pieza elegida al azar sea defectuosa",
    dado: "Una pieza es defectuosa.",
    fue: "la fabricara",
  },
  {
    todos: "De las declaraciones de renta de una zona",
    cada: "Tienen errores",
    via: ["la gestoría", "el contribuyente", "el banco"],
    reparto: "lo hace",
    uno: "una declaración elegida al azar tenga errores",
    dado: "Una declaración tiene errores.",
    fue: "la hiciera",
  },
] as const;
function tresVias(r: Rng) {
  const e = pick(r, ESCENAS);
  const p1 = R(r, 20, 45, 5);
  const p2 = R(r, 20, 45, 5);
  const p = [p1, p2, 100 - p1 - p2].map((x) => x / 100);
  const d = shuffle(r, [1, 2, 3, 4, 5, 6, 8, 10, 12])
    .slice(0, 3)
    .map((x) => x / 100);
  const c = p.map((x, i) => x * d[i]!);
  return {
    e,
    p,
    d,
    c,
    t: sum(c),
    ctx:
      `${e.todos}, ${e.via.map((v, i) => `el ${pct(p[i]!)} ${e.reparto} ${v}`).join(", ")}. ` +
      `${e.cada}, respectivamente, el ${pct(d[0]!)}, el ${pct(d[1]!)} y el ${pct(d[2]!)}.`,
  };
}

T("prob_total", 5, (r) => {
  const { p, d, c, t, ctx, e } = tresVias(r);
  return {
    ctx,
    q: `¿Cuál es la probabilidad de que ${e.uno}?`,
    ok: n(t),
    why: "Es la probabilidad total: se suman las tres vías.",
    wrong: [
      [n(sum(d) / 3), "Es la media simple, sin tener en cuenta el peso de cada vía."],
      [n(sum(d)), "Suma las condicionadas sin ponderarlas."],
      [n(Math.max(...c)), "Es solo una de las vías."],
      [n(1 - t), "Es la probabilidad del suceso contrario."],
    ],
    formula: "P(D) = Σ P(Vᵢ)·P(D | Vᵢ)",
    steps: [`${p.map((x, i) => `${n(x)}·${n(d[i]!)}`).join(" + ")} = ${n(t)}`],
  };
});

T("bayes", 5, (r) => {
  const { p, d, c, t, ctx, e } = tresVias(r);
  const i = R(r, 0, 2);
  const v = e.via[i]!;
  return {
    ctx,
    q: `${e.dado} ¿Cuál es la probabilidad de que ${e.fue} ${v}?`,
    ok: n(c[i]! / t),
    why: "Es el teorema de Bayes: la vía pedida entre la probabilidad total.",
    wrong: [
      [n(c[i]!), "Es la probabilidad conjunta: falta dividir por la total."],
      [n(d[i]!), "Es la condicionada al revés."],
      [n(p[i]!), "Es la probabilidad a priori, sin usar la información."],
      [n(t), "Es la probabilidad total."],
    ],
    formula: "P(Vᵢ | D) = P(Vᵢ)·P(D | Vᵢ) / P(D)",
    steps: [
      `P(D) = ${c.map((x) => n(x)).join(" + ")} = ${n(t)}`,
      `${n(c[i]!)} / ${n(t)} = ${n(c[i]! / t)}`,
    ],
    concept: "Si el enunciado ya da el resultado como sabido, la probabilidad es condicionada.",
  };
});

T("cadena", 5, (r) => {
  const a = R(r, 30, 70, 5) / 100;
  const b = R(r, 40, 80, 5) / 100;
  const c = R(r, 50, 90, 5) / 100;
  if (new Set([a, b, c]).size < 3) return null;
  return {
    ctx: `El ${pct(a)} de los clientes abre el correo de una campaña; de ellos, el ${pct(b)} entra en la web; y de los que entran, el ${pct(c)} compra.`,
    q: "¿Qué probabilidad hay de que un cliente abra el correo, entre en la web y compre?",
    ok: n(a * b * c),
    why: "Es la regla del producto con probabilidades encadenadas.",
    wrong: [
      [n(b * c), "Falta la probabilidad de abrir el correo."],
      [n(a * b), "Falta la compra."],
      [n(c), "Es la probabilidad de comprar de quien ya está en la web."],
      [n((a + b + c) / 3), "Las probabilidades encadenadas se multiplican, no se promedian."],
    ],
    formula: "P(A∩B∩C) = P(A)·P(B | A)·P(C | A∩B)",
    steps: [`${n(a)} · ${n(b)} · ${n(c)} = ${n(a * b * c)}`],
  };
});

T("intentos", 5, (r) => {
  const k = R(r, 4, 6);
  const m = R(r, 3, 4);
  const premio = R(r, 10, 60, 5) * 1000;
  const p = 1 - (1 - 1 / k) ** m;
  return {
    ctx: `En un concurso, cada uno de los ${m} participantes prueba una llave de un juego propio de ${k}, de las que solo una abre el cofre. Si alguien lo abre, se entrega un premio de ${n(premio)} € y acaba el juego.`,
    q: "¿Cuál es el coste esperado del premio?",
    ok: `${n(premio * p, 2)} €`,
    why: "Se entrega salvo que fallen todos; los intentos son independientes.",
    wrong: [
      [
        `${n((premio * m) / k, 2)} €`,
        "Suma las probabilidades como si los aciertos fueran incompatibles.",
      ],
      [`${n(premio * (1 - p), 2)} €`, "Usa la probabilidad de que no se entregue."],
      [`${n(premio / k, 2)} €`, "Solo cuenta un intento."],
      [`${n(premio)} €`, "El premio no se entrega siempre."],
    ],
    formula: "P(al menos uno) = 1 − P(ninguno)",
    steps: [
      `P(ninguno) = (${k - 1}/${k})^${m} = ${n(1 - p)}`,
      `${n(premio)} · ${n(p)} ≈ ${n(premio * p, 2)}`,
    ],
  };
});

TH("t5", 5, [
  {
    q: "Dos sucesos con probabilidad positiva que son incompatibles:",
    ok: "No pueden ser independientes",
    why: "P(A∩B) = 0, pero P(A)·P(B) > 0.",
    w: [
      ["Son siempre independientes", "Si ocurre uno, el otro es imposible: dependen."],
      ["Suman siempre probabilidad 1", "Eso solo pasa si además son complementarios."],
      ["Pueden ocurrir a la vez", "Incompatibles significa justo lo contrario."],
    ],
  },
  {
    q: "Si P(A | B) = P(A), entonces:",
    ok: "A y B son independientes",
    why: "Saber que ocurre B no cambia la probabilidad de A.",
    w: [
      ["A y B son incompatibles", "Entonces P(A | B) sería 0."],
      ["A está incluido en B", "No se deduce de la igualdad."],
      ["P(A∩B) = P(A) + P(B)", "Con independencia, P(A∩B) = P(A)·P(B)."],
    ],
  },
]);

// ───────────── Tema 6 ─────────────
function discreta(r: Rng) {
  const xs = [0, 1, 2, 3];
  // Probabilitats en vintens: quatre talls que sumen 20.
  const cuts = shuffle(
    r,
    Array.from({ length: 19 }, (_, i) => i + 1),
  )
    .slice(0, 3)
    .sort((a, b) => a - b);
  const w = [cuts[0]!, cuts[1]! - cuts[0]!, cuts[2]! - cuts[1]!, 20 - cuts[2]!];
  const t = 20;
  const p = w.map((x) => x / t);
  const E = sum(xs.map((x, i) => x * p[i]!));
  const E2 = sum(xs.map((x, i) => x * x * p[i]!));
  return {
    xs,
    p,
    E,
    E2,
    V: E2 - E * E,
    fig: {
      kind: "table" as const,
      head: ["x", ...xs.map(String)],
      rows: [["P(X = x)", ...p.map((v) => n(v))]],
    },
  };
}

T("esperanza_varianza", 6, (r) => {
  const d = discreta(r);
  return {
    ctx: "Número de averías diarias (X) de una máquina:",
    fig: d.fig,
    q: "El valor esperado y la varianza de X son:",
    ok: `${n(d.E)} y ${n(d.V)}`,
    why: "E(X) pondera cada valor por su probabilidad y V(X) = E(X²) − E(X)².",
    wrong: [
      [`${n(d.E)} y ${n(d.E2)}`, "Falta restar E(X)²: eso es E(X²)."],
      [`${n(d.E)} y ${n(Math.sqrt(d.V))}`, "Es la desviación estándar."],
      [`${n(1.5)} y ${n(d.V)}`, "Es la media simple de los valores, sin ponderar."],
      [`${n(d.E)} y ${n(d.E2 - d.E)}`, "Falta elevar E(X) al cuadrado."],
    ],
    formula: "V(X) = E(X²) − E(X)²",
    steps: [`E(X) = ${n(d.E)}`, `E(X²) = ${n(d.E2)}`, `V(X) = ${n(d.E2)} − ${n(d.E)}² = ${n(d.V)}`],
  };
});

T("lineal_ev", 6, (r) => {
  const E = R(r, 2, 12);
  const V = R(r, 1, 9);
  const a = R(r, 2, 6);
  const b = R(r, 5, 40, 5);
  return {
    ctx: `X es el número de unidades vendidas al día, con E(X) = ${E} y V(X) = ${V}. El beneficio es B = ${a}X − ${b}.`,
    q: "La esperanza y la varianza de B son:",
    ok: `${n(a * E - b)} y ${n(a * a * V)}`,
    why: "La constante solo afecta a la esperanza; el factor sale al cuadrado en la varianza.",
    wrong: [
      [`${n(a * E - b)} y ${n(a * V)}`, "El factor va al cuadrado."],
      [`${n(a * E - b)} y ${n(a * a * V - b)}`, "Restar una constante no cambia la varianza."],
      [`${n(a * E)} y ${n(a * a * V)}`, "Falta restar la constante a la esperanza."],
    ],
    formula: "E(aX + b) = a·E(X) + b,   V(aX + b) = a²·V(X)",
    steps: [`${a}·${E} − ${b} = ${n(a * E - b)}`, `${a}²·${V} = ${n(a * a * V)}`],
  };
});

T("cuantia_k", 6, (r) => {
  const m = R(r, 2, 4) * 2;
  const c = m + R(r, 2, 6);
  const xs = [1, 2, 3, 4].map((x) => (x * m) / 2);
  const g = xs.map((x) => 2 * c * m - 2 * x * 2);
  if (g.some((v) => v <= 0)) return null;
  const S = sum(g);
  const ok = (g[0]! + g[1]!) / (S - g[3]!);
  return {
    ctx: `X tiene función de cuantía P(X = x) = k·(${2 * c * m} − 4x) para x = ${xs.join(", ")}.`,
    q: `Si se sabe que X no supera ${xs[2]}, ¿cuál es la probabilidad de que sea como máximo ${xs[1]}?`,
    ok: n(ok),
    why: "La k se simplifica: basta con dividir las sumas de los valores permitidos.",
    wrong: [
      [n((g[0]! + g[1]!) / S), "Falta condicionar: divide por todos los valores."],
      [n((S - g[3]!) / S), `Es P(X ≤ ${xs[2]}).`],
      [n(g[1]! / (S - g[3]!)), `Es la de exactamente ${xs[1]}.`],
      [n(2 / 3), "Supone que todos los valores son igual de probables."],
    ],
    formula: "P(A | B) = P(A∩B) / P(B)",
    steps: [`Sin k: ${g.join(", ")}`, `${g[0]! + g[1]!} / ${S - g[3]!} = ${n(ok)}`],
  };
});

T("densidad_prob", 6, (r) => {
  const b = R(r, 2, 6);
  const c = R(r, 1, b - 1);
  const ok = 1 - (c * c) / (b * b);
  return {
    ctx: `X tiene densidad f(x) = k·x en [0, ${b}] y 0 fuera.`,
    q: `¿Cuánto vale P(X > ${c})?`,
    ok: n(ok),
    why: `El área total debe ser 1, así que k = 2/${b * b} y F(x) = x²/${b * b}.`,
    wrong: [
      [n((c * c) / (b * b)), `Es P(X ≤ ${c}).`],
      [n(1 - c / b), "Supone una densidad constante (uniforme)."],
      [n((2 * c) / (b * b)), `Es el valor de la densidad en ${c}, no una probabilidad.`],
      [n((b * b - c * c) / 2), "Falta multiplicar por k."],
    ],
    formula: "∫ f(x) dx = 1",
    steps: [`k·${b}²/2 = 1 → k = ${n(2 / (b * b))}`, `1 − ${c}²/${b}² = ${n(ok)}`],
  };
});

T("densidad_media", 6, (r) => {
  const b = R(r, 2, 9);
  const E = (2 * b) / 3;
  const V = (b * b) / 18;
  return {
    ctx: `X tiene densidad f(x) = ${n(2 / (b * b), 4)}·x (es decir, 2x/${b * b}) en [0, ${b}] y 0 fuera.`,
    q: "La esperanza y la varianza de X son:",
    ok: `${n(E, 3)} y ${n(V, 3)}`,
    why: "Se integran x·f(x) y x²·f(x), y se aplica V = E(X²) − E(X)².",
    wrong: [
      [`${n(b / 2, 3)} y ${n((b * b) / 12, 3)}`, "Son las de una variable uniforme."],
      [`${n(E, 3)} y ${n((b * b) / 2, 3)}`, "Es E(X²): falta restar E(X)²."],
      [`1 y ${n(V, 3)}`, "Es el área bajo la densidad, no la esperanza."],
      [`${n(E, 3)} y ${n(Math.sqrt(V), 3)}`, "Es la desviación estándar."],
    ],
    formula: "E(X) = ∫ x·f(x) dx",
    steps: [
      `E(X) = 2·${b}³/(3·${b * b}) = ${n(E, 3)}`,
      `E(X²) = 2·${b}⁴/(4·${b * b}) = ${n((b * b) / 2, 3)}`,
      `V(X) = ${n(V, 3)}`,
    ],
  };
});

T("distribucion_cond", 6, (r) => {
  const b = pick(r, [4, 5, 8, 10]);
  const [x, y] = [R(r, 1, b - 3), R(r, b - 2, b - 1)];
  const F = (v: number) => (v * v) / (b * b);
  return {
    ctx: `El tiempo de reparación (horas) tiene función de distribución F(x) = x²/${b * b} para 0 ≤ x ≤ ${b}.`,
    q: `Una reparación ha durado menos de ${y} horas. ¿Cuál es la probabilidad de que haya durado menos de ${x}?`,
    ok: n(F(x) / F(y)),
    why: "Durar menos del primer valor ya implica durar menos del segundo: se dividen los dos valores de F.",
    wrong: [
      [n(F(x)), "Falta condicionar."],
      [n(F(y) - F(x)), `Es P(${x} < X < ${y}).`],
      [n(x / y), "Trata F como si fuera lineal."],
      [n(1 - F(x) / F(y)), "Es la probabilidad contraria."],
    ],
    formula: "P(X < a | X < b) = F(a) / F(b)",
    steps: [
      `F(${x}) = ${n(F(x))}`,
      `F(${y}) = ${n(F(y))}`,
      `${n(F(x))} / ${n(F(y))} = ${n(F(x) / F(y))}`,
    ],
  };
});

T("beneficio_precio", 6, (r) => {
  const E = R(r, 10, 60, 5);
  const c = R(r, 2, 15);
  const g = R(r, 2, 8);
  return {
    ctx: `La demanda diaria de un producto tiene una esperanza de ${E} unidades. Cada unidad cuesta ${c} €.`,
    q: `¿A qué precio hay que venderla para tener un beneficio esperado de ${n(E * g)} € al día?`,
    ok: `${n(c + g)} €`,
    why: "El beneficio es (precio − coste)·X y la esperanza es lineal.",
    wrong: [
      [`${n(g)} €`, "Es el margen por unidad: falta sumar el coste."],
      [`${n(c * g)} €`, "El margen se suma al coste, no se multiplica."],
      [`${n(c + E * g)} €`, "Suma el beneficio total al coste de una unidad."],
      [`${n(Math.abs(c - g) + 0.5)} €`, "No cubre el coste más el margen necesario."],
    ],
    formula: "E(B) = (p − c)·E(X)",
    steps: [`(p − ${c})·${E} = ${n(E * g)} → p − ${c} = ${g}`, `p = ${c + g}`],
  };
});

TH("t6", 6, [
  {
    q: "¿Qué propiedad cumple siempre una función de distribución F(x)?",
    ok: "Es no decreciente",
    why: "Al aumentar x solo se puede acumular más probabilidad.",
    w: [
      ["Puede valer más de 1", "Es una probabilidad: va de 0 a 1."],
      ["Es estrictamente creciente", "Puede tener tramos planos."],
      ["F(x) = P(X = x)", "F(x) = P(X ≤ x)."],
    ],
  },
  {
    q: "Si X es una variable aleatoria continua:",
    ok: "P(X = a) = 0 para cualquier valor a",
    why: "La probabilidad es un área, y sobre un punto el área es cero.",
    w: [
      ["P(X = a) = f(a)", "f(a) es una densidad, no una probabilidad."],
      ["La densidad no puede ser mayor que 1", "Puede serlo: lo que vale 1 es el área total."],
      ["P(X < a) es distinta de P(X ≤ a)", "Son iguales, porque P(X = a) = 0."],
    ],
  },
]);

// ───────────── Tema 7 ─────────────
T("binomial_k", 7, (r) => {
  const m = R(r, 4, 8);
  const p = R(r, 1, 8) / 20;
  const k = R(r, 1, 3);
  const pr = (j: number) => comb(m, j) * p ** j * (1 - p) ** (m - j);
  return {
    ctx: `El ${pct(p)} de los clientes de una tienda pide factura. Se atiende a ${m} clientes, independientes entre sí.`,
    q: `¿Cuál es la probabilidad de que la pidan exactamente ${k}?`,
    ok: n(pr(k)),
    why: `X sigue una binomial B(${m}; ${n(p)}).`,
    wrong: [
      [
        n(p ** k * (1 - p) ** (m - k)),
        "Falta el número combinatorio: hay varias maneras de elegir los clientes.",
      ],
      [
        n(sum(Array.from({ length: k + 1 }, (_, j) => pr(j)))),
        `Es la probabilidad de ${k} o menos.`,
      ],
      [n(comb(m, k) * p ** k), "Faltan los que no la piden."],
      [n(1 - pr(k)), "Es la probabilidad contraria."],
    ],
    formula: "P(X = k) = C(n, k)·pᵏ·(1 − p)ⁿ⁻ᵏ",
    steps: [
      `C(${m}, ${k}) = ${comb(m, k)}`,
      `${comb(m, k)} · ${n(p)}^${k} · ${n(1 - p)}^${m - k} = ${n(pr(k))}`,
    ],
  };
});

T("binomial_alguno", 7, (r) => {
  const m = R(r, 5, 12);
  const p = R(r, 2, 15) / 100;
  const q0 = (1 - p) ** m;
  return {
    ctx: `Una máquina produce un ${pct(p)} de piezas defectuosas. Se toman ${m} piezas al azar, independientes.`,
    q: "¿Cuál es la probabilidad de encontrar al menos una defectuosa?",
    ok: n(1 - q0),
    why: "Es más corto calcular la contraria: que no haya ninguna.",
    wrong: [
      [n(q0), "Es la probabilidad de que no haya ninguna."],
      [n(m * p), "Es el número esperado de defectuosas."],
      [n(m * p * (1 - p) ** (m - 1)), "Es la probabilidad de exactamente una."],
      [n(p), "Es la probabilidad para una sola pieza."],
    ],
    formula: "P(X ≥ 1) = 1 − (1 − p)ⁿ",
    steps: [`${n(1 - p)}^${m} = ${n(q0)}`, `1 − ${n(q0)} = ${n(1 - q0)}`],
  };
});

T("binomial_ev", 7, (r) => {
  const m = R(r, 50, 400, 50);
  const p = R(r, 1, 9) / 10;
  return {
    ctx: `El ${pct(p)} de los pedidos se entrega a tiempo. Hoy hay ${m} pedidos, independientes.`,
    q: "La media y la varianza del número de pedidos entregados a tiempo son:",
    ok: `${n(m * p)} y ${n(m * p * (1 - p))}`,
    why: "Es una binomial.",
    wrong: [
      [`${n(m * p)} y ${n(Math.sqrt(m * p * (1 - p)), 2)}`, "Es la desviación estándar."],
      [`${n(m * p)} y ${n(m * p)}`, "Falta multiplicar por 1 − p."],
      [`${n(m * p)} y ${n(m * m * p * (1 - p))}`, "n no va al cuadrado."],
      [`${n(p, 2)} y ${n(p * (1 - p))}`, "Son las de un solo pedido."],
    ],
    formula: "E(X) = n·p,   V(X) = n·p·(1 − p)",
  };
});

const NORMALES = [
  { que: "El peso de los paquetes", u: "g", m: [400, 900, 50], s: [10, 40, 5] },
  { que: "El salario mensual de la plantilla", u: "€", m: [1400, 2400, 50], s: [60, 200, 10] },
  { que: "La duración de las llamadas", u: "s", m: [150, 400, 10], s: [20, 60, 5] },
] as const;
function normal(r: Rng) {
  const e = pick(r, NORMALES);
  const m = R(r, e.m[0], e.m[1], e.m[2]);
  const s = R(r, e.s[0], e.s[1], e.s[2]);
  return {
    ...e,
    m,
    s,
    ctx: `${e.que} sigue una normal de media ${n(m)} ${e.u} y desviación estándar ${s} ${e.u}.`,
  };
}

T("normal_cola", 7, (r) => {
  const d = normal(r);
  const z = pick(r, [-2, -1.6, -1.5, -1.2, -1, -0.8, -0.5, 0.5, 0.8, 1, 1.2, 1.5, 1.6, 2]);
  const x = d.m + z * d.s;
  const mas = r() < 0.5;
  const F = phi(z);
  const ok = mas ? 1 - F : F;
  return {
    ctx: d.ctx,
    q: `¿Cuál es la probabilidad de un valor ${mas ? "superior" : "inferior"} a ${n(x, 2)} ${d.u}?`,
    ok: n(ok),
    why: `Se tipifica y se busca en la tabla: Z = ${n(z, 2)}.`,
    wrong: [
      [n(1 - ok), "Es la otra cola."],
      [n(Math.abs(0.5 - F)), "Es el área entre la media y ese valor."],
      [n(phi(z / 2)), "La tipificación no es correcta."],
      [n(2 * Math.min(F, 1 - F)), "Suma las dos colas."],
    ],
    formula: "Z = (X − μ) / σ",
    steps: [
      `Z = (${n(x, 2)} − ${n(d.m)}) / ${d.s} = ${n(z, 2)}`,
      `F(${n(z, 2)}) = ${n(F)}`,
      ...(mas ? [`1 − ${n(F)} = ${n(ok)}`] : []),
    ],
    concept: "F(−z) = 1 − F(z).",
  };
});

T("normal_intervalo", 7, (r) => {
  const d = normal(r);
  const z1 = pick(r, [-2, -1.5, -1, -0.5, 0.4, 0.6]);
  const z2 = pick(r, [0.8, 1, 1.4, 1.8, 2.2]);
  const N = R(r, 2, 20) * 1000;
  const [a, b] = [phi(z1), phi(z2)];
  const p = Number((b - a).toFixed(4));
  return {
    ctx: `${d.ctx} Hay ${n(N)} observaciones.`,
    q: `¿Cuántas cabe esperar entre ${n(d.m + z1 * d.s, 2)} y ${n(d.m + z2 * d.s, 2)} ${d.u}?`,
    ok: n(N * p, 0),
    why: "Es la diferencia de los dos valores de la tabla por el número de observaciones.",
    wrong: [
      [n(N * b, 0), "Cuenta todas las que quedan por debajo del valor superior."],
      [n(N * (1 - p), 0), "Son las que quedan fuera del intervalo."],
      [n(N * a, 0), "Son las que quedan por debajo del valor inferior."],
      [n(N * (1 - b), 0), "Son las que quedan por encima del valor superior."],
    ],
    formula: "P(a < X < b) = F(z₂) − F(z₁)",
    steps: [
      `z₁ = ${n(z1, 2)}, z₂ = ${n(z2, 2)}`,
      `${n(b)} − ${n(a)} = ${n(p)}`,
      `${n(N)} · ${n(p)} ≈ ${n(N * p, 0)}`,
    ],
  };
});

T("normal_inversa", 7, (r) => {
  const d = normal(r);
  const [p, z] = pick<readonly [number, number]>(r, [
    [0.9, 1.28],
    [0.95, 1.645],
    [0.975, 1.96],
    [0.75, 0.67],
  ]);
  const arriba = r() < 0.5;
  const x = arriba ? d.m + z * d.s : d.m - z * d.s;
  return {
    ctx: d.ctx,
    q: `¿Qué valor deja por ${arriba ? "encima" : "debajo"} solo el ${pct(1 - p)} de los casos?`,
    ok: `${n(x, 2)} ${d.u}`,
    why: `Se busca ${n(p, 3)} dentro de la tabla (z = ${n(z, 3)}) y se deshace la tipificación.`,
    wrong: [
      [`${n(2 * d.m - x, 2)} ${d.u}`, "Es el valor simétrico: está en la otra cola."],
      [`${n(d.m + (arriba ? 1 : -1) * p * d.s, 2)} ${d.u}`, "Usa la probabilidad en lugar de z."],
      [`${n(d.m * (arriba ? p : 1 - p), 2)} ${d.u}`, "Aplica el porcentaje a la media."],
      [`${n(z * d.s, 2)} ${d.u}`, "Falta sumar la media."],
    ],
    formula: "x = μ + z·σ",
    steps: [`${n(d.m)} ${arriba ? "+" : "−"} ${n(z, 3)}·${d.s} = ${n(x, 2)}`],
  };
});

TH("t7", 7, [
  {
    q: "¿Qué condición NO hace falta para que X siga una binomial B(n, p)?",
    ok: "Que p sea igual a 0,5",
    why: "p puede ser cualquier valor entre 0 y 1.",
    w: [
      ["Que las pruebas sean independientes", "Sí hace falta."],
      ["Que la probabilidad de éxito sea la misma en cada prueba", "Sí hace falta."],
      ["Que cada prueba tenga solo dos resultados", "Sí hace falta: éxito o fracaso."],
    ],
  },
  {
    q: "En una distribución normal es cierto que:",
    ok: "La media, la mediana y la moda coinciden",
    why: "Es simétrica y tiene un solo máximo, en la media.",
    w: [
      [
        "El 95 % de los valores está entre μ − σ y μ + σ",
        "Entre esos valores está aproximadamente el 68 %.",
      ],
      ["Solo puede tomar valores positivos", "Toma cualquier valor real."],
      ["Al aumentar σ, la curva se desplaza a la derecha", "Se aplana; la desplaza la media."],
    ],
  },
  {
    q: "Si X es normal y se define Z = (X − μ)/σ, entonces Z:",
    ok: "Tiene media 0 y varianza 1",
    why: "Es la normal estándar, la de la tabla.",
    w: [
      ["Tiene media 1 y varianza 0", "Está al revés."],
      ["Tiene la misma varianza que X", "Al dividir por σ, la varianza pasa a ser 1."],
      ["Se mide en las unidades de X", "No tiene unidades."],
    ],
  },
]);
