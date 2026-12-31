/** Banc de preguntes d'Estadística I · temes 1 a 4. Contingut en castellà. */
import { R, type Rng, createCollector, n, pct, pick, quantile, shuffle, sum } from "./helpers";

const { T, TH, templates } = createCollector();
export { templates };

// ───────────── Tema 1 ─────────────
const TIPOS = {
  nominal: "Cualitativa nominal",
  ordinal: "Cualitativa ordinal",
  discreta: "Cuantitativa discreta",
  continua: "Cuantitativa continua",
} as const;
type Tipo = keyof typeof TIPOS;
const POR_QUE: Record<Tipo, string> = {
  nominal: "Son categorías sin ningún orden natural.",
  ordinal: "Son categorías con un orden natural, aunque se codifiquen con números.",
  discreta: "Es un recuento: toma valores aislados (0, 1, 2…).",
  continua: "Es una medida: entre dos valores siempre cabe otro.",
};
const VARIABLES: ReadonlyArray<readonly [string, Tipo]> = [
  ["Sector de actividad de una empresa", "nominal"],
  ["Código postal del domicilio", "nominal"],
  ["Medio de transporte codificado como 1 metro, 2 autobús, 3 coche", "nominal"],
  ["Tipo de contrato (temporal, indefinido, formación)", "nominal"],
  ["Nivel de renta codificado como 0 baja, 1 media, 2 alta", "ordinal"],
  ["Grado de satisfacción de 1 (nada) a 5 (mucho)", "ordinal"],
  ["Nivel de estudios terminados", "ordinal"],
  ["Calificación crediticia (AAA, AA, A, BBB…)", "ordinal"],
  ["Número de televisores en la vivienda", "discreta"],
  ["Número de reclamaciones recibidas en un día", "discreta"],
  ["Número de trabajadores de una tienda", "discreta"],
  ["Consumo de agua en m³ de la última factura", "continua"],
  ["Tiempo de espera en minutos en una ventanilla", "continua"],
  ["Peso de un paquete en kg", "continua"],
];
T(
  "tipo_var",
  1,
  (r) => {
    const [v, t] = pick(r, VARIABLES);
    return {
      q: `¿De qué tipo es la variable «${v}»?`,
      ok: TIPOS[t],
      why: POR_QUE[t],
      wrong: (Object.keys(TIPOS) as Tipo[])
        .filter((k) => k !== t)
        .map((k) => [TIPOS[k], `No: ${POR_QUE[k].charAt(0).toLowerCase()}${POR_QUE[k].slice(1)}`]),
      concept: "Primero mira si se mide o cuenta (cuantitativa) o si son categorías (cualitativa).",
    };
  },
  "teoria",
);

T(
  "muestra",
  1,
  (r) => {
    const N = R(r, 20, 90, 5) * 1000;
    const m = R(r, 200, 800, 50);
    const x = R(r, 60, 140);
    const quien = pick(r, [
      "estudiantes de una universidad",
      "clientes de un banco",
      "hogares de una ciudad",
    ]);
    return {
      ctx: `Para conocer el gasto medio mensual en ocio de los ${n(N)} ${quien} se encuesta a ${m}, elegidos al azar. El gasto medio de los encuestados es de ${x} €.`,
      q: `El valor de ${x} € es:`,
      ok: "Un estadístico, porque se calcula con la muestra",
      why: `Resume a los ${m} encuestados. Sirve para estimar el parámetro, que es el gasto medio de los ${n(N)}.`,
      wrong: [
        [
          "Un parámetro, porque resume a toda la población",
          `La población son los ${n(N)}, y no se ha preguntado a todos.`,
        ],
        ["El tamaño muestral", `El tamaño muestral es ${m}.`],
        ["Una variable cualitativa", "Es una media, el resumen de una variable cuantitativa."],
      ],
      concept: "Población → parámetros (μ, σ²). Muestra → estadísticos (x̄, S²).",
    };
  },
  "teoria",
);

TH("t1", 1, [
  {
    q: "Un experimento aleatorio se caracteriza porque:",
    ok: "Se conocen todos los resultados posibles, pero no cuál saldrá",
    why: "Se puede repetir en las mismas condiciones y el resultado es incierto, dentro de un conjunto conocido.",
    w: [
      ["Se conoce de antemano el resultado final", "Eso es un experimento determinista."],
      ["Solo se puede realizar una vez", "La idea de repetición forma parte de la definición."],
      [
        "Hay que realizarlo en condiciones diferentes cada vez",
        "Se repite en las mismas condiciones.",
      ],
      ["No se sabe qué resultados son posibles", "El conjunto de resultados sí se conoce."],
    ],
  },
  {
    q: "¿Cuál de estas magnitudes NO es objeto de estudio de la Estadística?",
    ok: "La cuota mensual de una hipoteca a tipo de interés fijo",
    why: "Se conoce con exactitud desde el principio: es determinista.",
    w: [
      ["El número de coches matriculados cada mes", "Es incierto antes de observarlo."],
      ["El precio diario de una acción", "Es incierto antes de observarlo."],
      ["El tiempo de espera en una reclamación telefónica", "Es incierto antes de observarlo."],
    ],
  },
  {
    q: "La inferencia estadística consiste en:",
    ok: "Extender a la población las conclusiones obtenidas con la muestra",
    why: "Usa estimación y contraste de hipótesis, y se apoya en la probabilidad.",
    w: [
      ["Ordenar y resumir los datos de la muestra", "Eso es la estadística descriptiva."],
      ["Observar a todos los individuos de la población", "Eso es un censo."],
      ["Representar los datos con gráficos", "Eso es la estadística descriptiva."],
    ],
  },
]);

// ───────────── Tema 2 ─────────────
interface Tabla {
  xs: number[];
  f: number[];
  total: number;
}
function tablaDiscreta(r: Rng, k = 5): Tabla {
  const x0 = R(r, 0, 2);
  const xs = Array.from({ length: k }, (_, i) => x0 + i);
  const f = xs.map(() => R(r, 4, 30));
  return { xs, f, total: sum(f) };
}
const acumula = (f: readonly number[]): number[] => {
  let a = 0;
  return f.map((x) => (a += x));
};

T("frec_como_maximo", 2, (r) => {
  const { xs, f, total } = tablaDiscreta(r);
  const i = R(r, 1, 3);
  const N = acumula(f);
  const x = xs[i]!;
  const v = N[i]! / total;
  return {
    ctx: `Número de averías diarias (X) en ${total} días:`,
    fig: { kind: "table", head: ["X", "nᵢ"], rows: xs.map((a, j) => [String(a), String(f[j])]) },
    q: `¿En qué porcentaje de los días hubo como máximo ${x} averías?`,
    ok: pct(v),
    why: `Se suman las frecuencias hasta X = ${x}, incluida: ${N[i]} de ${total}.`,
    wrong: [
      [pct(f[i]! / total), `Es el porcentaje de días con exactamente ${x}.`],
      [pct(N[i - 1]! / total), `Es el de menos de ${x}: falta incluir el propio ${x}.`],
      [pct(1 - v), `Es el de más de ${x}.`],
      [pct(1 - N[i - 1]! / total), `Es el de ${x} o más.`],
    ],
    formula: "Fᵢ = Nᵢ / n",
    steps: [`Nᵢ = ${f.slice(0, i + 1).join(" + ")} = ${N[i]}`, `${N[i]} / ${total} = ${pct(v)}`],
    concept: "«Como máximo» incluye el valor; «menos de» no.",
  };
});

T("frec_al_menos", 2, (r) => {
  const { xs, f, total } = tablaDiscreta(r);
  const i = R(r, 1, 3);
  const N = acumula(f);
  const x = xs[i]!;
  const ok = total - N[i - 1]!;
  return {
    ctx: `Distribución del número de hijos (X) en ${total} familias, con frecuencias absolutas acumuladas:`,
    fig: { kind: "table", head: ["X", "Nᵢ"], rows: xs.map((a, j) => [String(a), String(N[j])]) },
    q: `¿Cuántas familias tienen al menos ${x} hijos?`,
    ok: String(ok),
    why: `Son todas menos las que tienen ${x - 1} o menos.`,
    wrong: [
      [String(N[i]), `Es el número con ${x} o menos.`],
      [String(total - N[i]!), `Es el número con más de ${x}: falta el propio ${x}.`],
      [String(f[i]), `Es el número con exactamente ${x}.`],
      [String(N[i - 1]), `Es el número con menos de ${x}.`],
    ],
    steps: [`${total} − ${N[i - 1]} = ${ok}`],
    concept: "Al menos x = n − N del valor anterior.",
  };
});

T("escalera_salto", 2, (r) => {
  const cortes = shuffle(r, [5, 10, 15, 20, 25, 30, 40, 45, 55, 60, 65, 70, 80, 85, 90, 95])
    .slice(0, 4)
    .sort((a, b) => a - b);
  const F = [...cortes, 100];
  const i = R(r, 1, 3);
  const dias = R(r, 200, 600, 100);
  const salto = F[i]! - F[i - 1]!;
  return {
    ctx: `La función de distribución empírica del número de créditos concedidos al día, en ${dias} días, sube así:`,
    fig: {
      kind: "table",
      head: ["Créditos", "Fᵢ"],
      rows: F.map((v, j) => [String(j + 1), n(v / 100, 2)]),
    },
    q: `¿En cuántos días se concedieron exactamente ${i + 1} créditos?`,
    ok: n((dias * salto) / 100),
    why: "La frecuencia de un valor es la altura del escalón en ese punto.",
    wrong: [
      [n((dias * F[i]!) / 100), `Es el número de días con ${i + 1} o menos.`],
      [n((dias * (100 - F[i]!)) / 100), `Es el número de días con más de ${i + 1}.`],
      [n((dias * F[i - 1]!) / 100), `Es el número de días con ${i} o menos.`],
      [n(salto), "Es el porcentaje, no el número de días."],
    ],
    formula: "fᵢ = Fᵢ − Fᵢ₋₁",
    steps: [
      `${n(F[i]! / 100, 2)} − ${n(F[i - 1]! / 100, 2)} = ${n(salto / 100, 2)}`,
      `${n(salto / 100, 2)} · ${dias} = ${n((dias * salto) / 100)}`,
    ],
  };
});

function tallo(r: Rng) {
  const base = R(r, 2, 5);
  const filas = [R(r, 3, 6), R(r, 6, 9), R(r, 7, 11), R(r, 4, 8), R(r, 2, 4)].map((m, i) => ({
    s: base + i,
    hojas: Array.from({ length: m }, () => R(r, 0, 9)).sort((a, b) => a - b),
  }));
  const datos = filas.flatMap((f) => f.hojas.map((h) => f.s * 10 + h));
  return {
    datos,
    fig: {
      kind: "text" as const,
      text: `Clave: 1 | 2 representa 120   (unidad de hoja: 10)   n = ${datos.length}\n\n${filas.map((f) => `${f.s} | ${f.hojas.join("")}`).join("\n")}`,
    },
  };
}

T("tallo_porcentaje", 2, (r) => {
  const { datos, fig } = tallo(r);
  const c = Math.floor(datos[0]! / 10) + R(r, 1, 3);
  const lim = c * 10;
  const menos = datos.filter((d) => d < lim).length;
  const N = datos.length;
  return {
    ctx: "Diagrama de tallo y hojas del gasto mensual (€) de una muestra de clientes:",
    fig,
    q: `¿Qué porcentaje de clientes gasta menos de ${lim * 10} €?`,
    ok: pct(menos / N),
    why: `Son las hojas de las filas anteriores al tallo ${c}: ${menos} de ${N}.`,
    wrong: [
      [pct(1 - menos / N), `Es el porcentaje que gasta ${lim * 10} € o más.`],
      [
        pct(datos.filter((d) => d < lim + 10).length / N),
        `Incluye por error la fila del tallo ${c}.`,
      ],
      [`${menos} %`, "Es el número de clientes, no el porcentaje."],
      [pct(datos.filter((d) => d < lim - 10).length / N), "Falta contar una fila."],
    ],
    steps: [`${menos} / ${N} = ${pct(menos / N)}`],
    concept: "Cada hoja es una observación: basta con contarlas.",
  };
});

T("tallo_cuantil", 2, (r) => {
  const { datos, fig } = tallo(r);
  const N = datos.length;
  const [nombre, k] = pick<readonly [string, number]>(r, [
    ["primer cuartil", 0.25],
    ["tercer cuartil", 0.75],
    ["decil 1", 0.1],
    ["decil 9", 0.9],
    ["percentil 60", 0.6],
  ]);
  const pos = Math.ceil(k * N - 1e-9);
  const v = datos[pos - 1]!;
  const otros = [...new Set(datos)]
    .filter((d) => d !== v)
    .sort((a, b) => Math.abs(a - v) - Math.abs(b - v));
  return {
    ctx: "Diagrama de tallo y hojas del gasto mensual (€) de una muestra de clientes:",
    fig,
    q: `Con la regla «primera observación con Nᵢ ≥ k·n», el ${nombre} es:`,
    ok: `${n(v * 10)} €`,
    why: `Es la observación número ${pos}, contando desde la menor.`,
    wrong: [
      [`${n(v)} €`, "Falta multiplicar por la unidad de hoja (10)."],
      [`${pos} €`, "Es la posición, no el valor de la variable."],
      ...otros
        .slice(0, 2)
        .map((o): [string, string] => [`${n(o * 10)} €`, `No es la observación número ${pos}.`]),
    ],
    steps: [`k·n = ${n(k, 2)} · ${N} = ${n(k * N, 2)} → observación ${pos}`],
    concept: "Un cuantil es un valor de la variable, no un número de individuos.",
  };
});

T("intervalo_densidad", 2, (r) => {
  const lim = [0, 10, 30, 60, 100];
  const f = lim.slice(1).map(() => R(r, 20, 90, 10));
  const total = sum(f);
  const dens = f.map((x, i) => x / (lim[i + 1]! - lim[i]!));
  const max = Math.max(...dens);
  if (dens.filter((d) => Math.abs(d - max) < 1e-9).length > 1) return null;
  const i = dens.indexOf(max);
  const nombre = (j: number) => `(${lim[j]}, ${lim[j + 1]}]`;
  return {
    ctx: `Antigüedad en meses de ${total} clientes, en intervalos de amplitud distinta:`,
    fig: {
      kind: "table",
      head: ["Intervalo", "nᵢ"],
      rows: f.map((x, j) => [nombre(j), String(x)]),
    },
    q: "En el histograma, ¿qué intervalo tiene la barra más alta (intervalo modal)?",
    ok: nombre(i),
    why: `Tiene la mayor densidad: ${f[i]} / ${lim[i + 1]! - lim[i]!} = ${n(max, 2)}.`,
    wrong: f.map((x, j): [string, string] => [
      nombre(j),
      `Su densidad es ${x} / ${lim[j + 1]! - lim[j]!} = ${n(dens[j]!, 2)}, menor.`,
    ]),
    formula: "altura = nᵢ / amplitud",
    steps: dens.map((d, j) => `${nombre(j)}: ${f[j]} / ${lim[j + 1]! - lim[j]!} = ${n(d, 2)}`),
    concept: "Con amplitudes distintas manda la densidad, no la frecuencia.",
  };
});

TH("t2", 2, [
  {
    q: "En un histograma, la frecuencia de cada intervalo la representa:",
    ok: "El área del rectángulo",
    why: "La altura es la densidad (frecuencia dividida por amplitud), así que el área da la frecuencia.",
    w: [
      [
        "La altura del rectángulo, siempre",
        "Solo es proporcional si todas las amplitudes son iguales.",
      ],
      ["La base del rectángulo", "La base es la amplitud del intervalo."],
      ["El punto medio del intervalo", "Es la marca de clase."],
    ],
  },
  {
    q: "¿Qué gráfico es adecuado para una variable cualitativa nominal?",
    ok: "Un diagrama de sectores",
    why: "Reparte el total entre categorías y no necesita orden ni escala.",
    w: [
      ["Un histograma", "Es para variables continuas agrupadas en intervalos."],
      ["Un diagrama de caja", "Necesita cuartiles, es decir, orden numérico."],
      [
        "Un diagrama en escalera de frecuencias acumuladas",
        "Acumular exige que los valores tengan orden.",
      ],
    ],
  },
]);

// ───────────── Tema 3 ─────────────
T("media_ponderada", 3, (r) => {
  const art = shuffle(r, ["Sillas", "Mesas", "Lámparas", "Estanterías", "Archivadores"]).slice(
    0,
    4,
  );
  const u = art.map(() => R(r, 5, 30, 5));
  const p = art.map(() => R(r, 4, 60, 4));
  const d = shuffle(r, [2, 3, 4, 5, 6, 8, 10]).slice(0, 4);
  const imp = u.map((x, i) => x * p[i]!);
  const tot = sum(imp);
  const ok = sum(imp.map((x, i) => x * d[i]!)) / tot;
  return {
    ctx: "Factura de un cliente, con un descuento distinto en cada artículo:",
    fig: {
      kind: "table",
      head: ["Artículo", "Unidades", "Precio (€)", "Descuento"],
      rows: art.map((a, i) => [a, String(u[i]), String(p[i]), `${d[i]} %`]),
    },
    q: "¿Cuál es el descuento medio aplicado en la factura?",
    ok: `${n(ok, 2)} %`,
    why: "Cada descuento se pondera por su importe (unidades × precio), que es sobre lo que se aplica.",
    wrong: [
      [`${n(sum(d) / 4, 2)} %`, "Es la media simple de los cuatro porcentajes, sin ponderar."],
      [
        `${n(sum(u.map((x, i) => x * d[i]!)) / sum(u), 2)} %`,
        "Pondera por unidades y no por importe.",
      ],
      [
        `${n(sum(p.map((x, i) => x * d[i]!)) / sum(p), 2)} %`,
        "Pondera por precio y no por importe.",
      ],
      [`${n(Math.max(...d), 2)} %`, "Es el descuento máximo."],
    ],
    formula: "x̄ = Σ wᵢ·xᵢ / Σ wᵢ",
    steps: [
      `Importes: ${imp.map((x) => n(x)).join(", ")}; total ${n(tot)}`,
      `Σ importe·descuento = ${n(sum(imp.map((x, i) => x * d[i]!)))}`,
      `${n(sum(imp.map((x, i) => x * d[i]!)))} / ${n(tot)} = ${n(ok, 2)} %`,
    ],
  };
});

T("media_grupo", 3, (r) => {
  const pa = R(r, 30, 50, 5);
  const pb = R(r, 20, 40, 5);
  const pc = 100 - pa - pb;
  const [a, b, c] = [R(r, 20, 60, 5) * 100, R(r, 20, 60, 5) * 100, R(r, 20, 90, 5) * 100];
  if (a === b || b === c || a === c) return null;
  const g = (pa * a + pb * b + pc * c) / 100;
  return {
    ctx: `Una región tiene tres zonas: A con el ${pa} % de la población, B con el ${pb} % y C con el resto. La renta media es de ${n(a)} € en A y de ${n(b)} € en B. En el conjunto de la región es de ${n(g)} €.`,
    q: "¿Cuál es la renta media en C?",
    ok: `${n(c)} €`,
    why: "La media global es la media de las zonas ponderada por su peso; se despeja la que falta.",
    wrong: [
      [`${n(3 * g - a - b)} €`, "Trata las tres zonas como si tuvieran el mismo peso."],
      [`${n(g)} €`, "Es la media global."],
      ["No se puede calcular sin conocer la población total", "Bastan los pesos relativos."],
      [`${n((c * pc) / 100)} €`, "Falta dividir por el peso de C."],
    ],
    formula: "x̄ = p_A·x̄_A + p_B·x̄_B + p_C·x̄_C",
    steps: [
      `${n(g)} − ${n(pa / 100)}·${n(a)} − ${n(pb / 100)}·${n(b)} = ${n((c * pc) / 100)}`,
      `${n((c * pc) / 100)} / ${n(pc / 100)} = ${n(c)}`,
    ],
  };
});

T("mediana_tabla", 3, (r) => {
  const { xs, f, total } = tablaDiscreta(r, 6);
  const me = quantile(xs, f, 0.5);
  const moda = xs[f.indexOf(Math.max(...f))]!;
  const media = sum(xs.map((x, i) => x * f[i]!)) / total;
  return {
    ctx: `Número de compras al mes (X) de ${total} clientes:`,
    fig: { kind: "table", head: ["X", "nᵢ"], rows: xs.map((a, j) => [String(a), String(f[j])]) },
    q: "La mediana de X es:",
    ok: String(me),
    why: `Es el primer valor con Nᵢ ≥ n/2 = ${n(total / 2, 1)}.`,
    wrong: [
      [String(moda), "Es la moda: el valor más frecuente."],
      [n(media, 2), "Es la media aritmética."],
      [n(total / 2, 1), "Es la posición central, no el valor de la variable."],
      [n((xs[0]! + xs[5]!) / 2, 1), "Es el punto medio entre el mínimo y el máximo."],
    ],
    steps: [`Nᵢ: ${acumula(f).join(", ")}`, `n/2 = ${n(total / 2, 1)} → Me = ${me}`],
  };
});

T("varianza_sumas", 3, (r) => {
  const m = R(r, 10, 40, 5);
  const media = R(r, 8, 30);
  const s2 = R(r, 4, 49);
  const S1 = m * media;
  const S2 = s2 * (m - 1) + m * media * media;
  return {
    ctx: `En una muestra de ${m} observaciones: Σxᵢ = ${n(S1)} y Σxᵢ² = ${n(S2)}.`,
    q: "La varianza muestral (con n − 1) es:",
    ok: n(s2, 2),
    why: "Se resta n·x̄² a la suma de cuadrados y se divide por n − 1.",
    wrong: [
      [n((s2 * (m - 1)) / m, 2), "Divide por n en lugar de n − 1."],
      [n(Math.sqrt(s2), 2), "Es la desviación estándar."],
      [n(S2 / m, 2), "Falta restar el cuadrado de la media."],
      [n(S2 / (m - 1), 2), "Falta restar n·x̄²."],
    ],
    formula: "S² = (Σxᵢ² − n·x̄²) / (n − 1)",
    steps: [`x̄ = ${n(S1)} / ${m} = ${media}`, `(${n(S2)} − ${m}·${media}²) / ${m - 1} = ${n(s2)}`],
  };
});

T("cv_comparar", 3, (r) => {
  const nombres = ["X1", "X2", "X3"];
  const m = nombres.map(() => R(r, 40, 400, 10));
  const cvs = shuffle(r, [0.18, 0.25, 0.32, 0.41, 0.5]).slice(0, 3);
  const s = m.map((x, i) => Math.round(x * cvs[i]! * 10) / 10);
  const cv = s.map((x, i) => x / m[i]!);
  const i = cv.indexOf(Math.min(...cv));
  return {
    ctx: "Ingresos diarios (€) en tres sucursales:",
    fig: {
      kind: "table",
      head: ["", "Media", "Desv. estándar"],
      rows: nombres.map((a, j) => [a, n(m[j]!), n(s[j]!, 1)]),
    },
    q: "¿En qué sucursal es más representativa la media?",
    ok: nombres[i]!,
    why: `Tiene el menor coeficiente de variación: ${n(cv[i]!, 3)}.`,
    wrong: [
      ...nombres
        .map((a, j): [string, string] => [a, `Su CV es ${n(cv[j]!, 3)}, mayor.`])
        .filter((_, j) => j !== i),
      ["En las tres por igual", "Los coeficientes de variación son distintos."],
    ],
    formula: "CV = S / |x̄|",
    steps: nombres.map((a, j) => `${a}: ${n(s[j]!, 1)} / ${n(m[j]!)} = ${n(cv[j]!, 3)}`),
    concept: "Para comparar dispersión con medias distintas se usa el CV, no la desviación.",
  };
});

T("posicion_z", 3, (r) => {
  const peor = r() < 0.5;
  const nombres = ["X1", "X2", "X3"];
  const m = nombres.map(() => R(r, 40, 240, 5));
  const s = m.map((x) => R(r, Math.ceil(x * 0.1), Math.ceil(x * 0.4)));
  const zs = shuffle(r, [-0.8, -0.4, 0.2, 0.6, 1.1, 1.5]).slice(0, 3);
  const x = m.map((a, i) => Math.round(a + zs[i]! * s[i]!));
  const z = x.map((a, i) => (a - m[i]!) / s[i]!);
  if (new Set(z.map((a) => a.toFixed(2))).size < 3) return null;
  const i = z.indexOf(peor ? Math.max(...z) : Math.min(...z));
  return {
    ctx: `Minutos que tarda la plantilla en montar tres productos. Un trabajador tarda ${x[0]}, ${x[1]} y ${x[2]} minutos, respectivamente.`,
    fig: {
      kind: "table",
      head: ["", "Media", "Varianza"],
      rows: nombres.map((a, j) => [a, n(m[j]!), n(s[j]! ** 2)]),
    },
    q: `¿En qué producto tiene ${peor ? "peor" : "mejor"} posición relativa dentro de la plantilla?`,
    ok: nombres[i]!,
    why: `Es un tiempo: cuanto mayor es la Z, peor. Aquí Z = ${n(z[i]!, 2)}, la ${peor ? "mayor" : "menor"} de las tres.`,
    wrong: [
      ...nombres
        .map((a, j): [string, string] => [a, `Su Z es ${n(z[j]!, 2)}.`])
        .filter((_, j) => j !== i),
      [
        "No se puede comparar: son productos distintos",
        "La tipificación permite comparar variables distintas.",
      ],
    ],
    formula: "Z = (x − x̄) / S",
    steps: nombres.map((a, j) => `${a}: (${x[j]} − ${m[j]}) / ${s[j]} = ${n(z[j]!, 2)}`),
    concept: "Ojo: si te dan la varianza, primero saca la raíz.",
  };
});

T("cv_lineal", 3, (r) => {
  const m = R(r, 20, 60, 2);
  const cv = R(r, 10, 40, 5) / 100;
  const a = R(r, 50, 300, 10);
  const b = R(r, 5, 20);
  const s = m * cv;
  const my = a + b * m;
  const ok = (b * s) / my;
  return {
    ctx: `El número de alumnos por aula tiene media ${m} y coeficiente de variación ${n(cv)}. La subvención por aula es de ${a} € fijos más ${b} € por alumno.`,
    q: "La media y el coeficiente de variación de la subvención son:",
    ok: `${n(my)} € y ${n(ok, 3)}`,
    why: "La parte fija desplaza la media, pero no cambia la desviación: el CV baja.",
    wrong: [
      [`${n(my)} € y ${n(cv, 3)}`, "El CV solo se conserva si no hay parte fija."],
      [`${n(b * m)} € y ${n(cv, 3)}`, "Falta sumar la parte fija a la media."],
      [`${n(my)} € y ${n((a + b * s) / my, 3)}`, "La constante no se suma a la desviación."],
    ],
    formula: "Y = a + bX → ȳ = a + b·x̄,  S_Y = |b|·S_X",
    steps: [
      `S_X = ${n(cv)} · ${m} = ${n(s, 2)}`,
      `ȳ = ${a} + ${b}·${m} = ${n(my)}`,
      `S_Y = ${b}·${n(s, 2)} = ${n(b * s, 2)}`,
      `CV = ${n(b * s, 2)} / ${n(my)} = ${n(ok, 3)}`,
    ],
  };
});

T(
  "politica_salarial",
  3,
  (r) => {
    const c = R(r, 40, 120, 10);
    return {
      q: "¿Qué política salarial reduce más la dispersión relativa de los salarios de una empresa?",
      ok: `Un aumento lineal de ${c} €`,
      why: "La desviación no cambia y la media sube, así que el CV baja.",
      wrong: [
        [`Una reducción lineal de ${c} €`, "La media baja con la misma desviación: el CV sube."],
        [`Un aumento del ${R(r, 3, 9)} %`, "Media y desviación crecen igual: el CV no cambia."],
        [`Una reducción del ${R(r, 3, 9)} %`, "Media y desviación bajan igual: el CV no cambia."],
      ],
      formula: "CV = S / |x̄|",
    };
  },
  "teoria",
);

T("atipicos", 3, (r) => {
  const q1 = R(r, 20, 60, 2);
  const ri = R(r, 10, 30, 2);
  const q3 = q1 + ri;
  const sup = q3 + 1.5 * ri;
  const inf = q1 - 1.5 * ri;
  return {
    ctx: `En una distribución, Q1 = ${q1} y Q3 = ${q3}.`,
    q: "¿A partir de qué valor se considera atípica una observación por la derecha?",
    ok: n(sup, 1),
    why: "Es el límite superior del diagrama de caja: Q3 más 1,5 veces el recorrido intercuartílico.",
    wrong: [
      [n(q3 + ri, 1), "Suma un solo recorrido intercuartílico."],
      [n(1.5 * q3, 1), "Multiplica Q3 por 1,5 en lugar de sumar 1,5·RI."],
      [n(inf, 1), "Es el límite por la izquierda."],
      [n(q3 + 3 * ri, 1), "Es el límite de los atípicos extremos (3·RI)."],
    ],
    formula: "Límites: Q1 − 1,5·RI  y  Q3 + 1,5·RI",
    steps: [`RI = ${q3} − ${q1} = ${ri}`, `${q3} + 1,5·${ri} = ${n(sup, 1)}`],
  };
});

T("caja_asimetria", 3, (r) => {
  const der = r() < 0.5;
  const w = [R(r, 3, 5), R(r, 3, 5), R(r, 7, 10), R(r, 10, 15)];
  const base = R(r, 5, 15);
  const L = sum(w);
  const out = [R(r, 8, 12), R(r, 15, 20)];
  const pts = [0, w[0]!, w[0]! + w[1]!, w[0]! + w[1]! + w[2]!, L];
  const at = out.map((o) => L + o);
  const tot = Math.max(...at);
  const tr = (v: number) => base + (der ? v : tot - v);
  const v = pts.map(tr).sort((a, b) => a - b) as [number, number, number, number, number];
  const lado = der ? "derecha" : "izquierda";
  const signo = der ? "positiva" : "negativa";
  const otro = der ? "negativa" : "positiva";
  return {
    ctx: "Diagrama de caja de una variable:",
    fig: {
      kind: "boxplot",
      min: v[0],
      q1: v[1],
      median: v[2],
      q3: v[3],
      max: v[4],
      outliers: at.map(tr).sort((a, b) => a - b),
    },
    q: "¿Qué se puede afirmar de la distribución?",
    ok: `Asimetría ${signo} y media ${der ? "mayor" : "menor"} que la mediana`,
    why: `La cola y los atípicos están a la ${lado} y arrastran la media hacia ese lado.`,
    wrong: [
      [
        `Asimetría ${otro} y media ${der ? "menor" : "mayor"} que la mediana`,
        "La cola larga está al otro lado.",
      ],
      [
        "Simétrica, con media igual a la mediana",
        "Los bigotes y la caja son claramente desiguales.",
      ],
      [
        `Asimetría ${signo} y media ${der ? "menor" : "mayor"} que la mediana`,
        "El signo es correcto, pero la media se desplaza hacia la cola.",
      ],
    ],
    concept: "La media persigue a la cola; la mediana es robusta.",
  };
});

T("caja_leer", 3, (r) => {
  const min = R(r, 5, 15);
  const q1 = min + R(r, 5, 10);
  const me = q1 + R(r, 4, 9);
  const q3 = me + R(r, 4, 9);
  const max = q3 + R(r, 5, 10);
  const N = R(r, 80, 240, 40);
  return {
    ctx: `Edad de ${N} usuarios de un servicio. Mínimo ${min}, Q1 = ${q1}, mediana ${me}, Q3 = ${q3} y máximo ${max}.`,
    fig: { kind: "boxplot", min, q1, median: me, q3, max, outliers: [] },
    q: "¿Qué afirmación es FALSA?",
    ok: `La mitad de los usuarios tiene más de ${q3} años`,
    why: `Por encima de Q3 = ${q3} está solo el 25 % de los usuarios.`,
    wrong: [
      [
        `Unos ${N / 4} usuarios tienen ${q1} años o menos`,
        "Es cierta: es el 25 % que queda por debajo de Q1.",
      ],
      [`El 50 % central tiene entre ${q1} y ${q3} años`, "Es cierta: es la caja."],
      [`El recorrido intercuartílico es de ${q3 - q1} años`, "Es cierta: Q3 − Q1."],
      [`La edad máxima del 50 % más joven es ${me} años`, "Es cierta: es la mediana."],
    ],
    concept: "Cada tramo del diagrama contiene el 25 % de los datos.",
  };
});

TH("t3", 3, [
  {
    q: "¿Qué afirmación sobre la desviación estándar es FALSA?",
    ok: "Solo toma valores entre 0 y 1",
    why: "Es mayor o igual que cero, pero no tiene límite superior: depende de las unidades.",
    w: [
      [
        "No cambia si se suma una constante a todos los datos",
        "Es cierta: un cambio de origen no altera la dispersión.",
      ],
      [
        "Se expresa en las mismas unidades que la variable",
        "Es cierta; la varianza va en unidades al cuadrado.",
      ],
      ["Mide la dispersión respecto a la media", "Es cierta: es su definición."],
      ["Es cero si todos los datos son iguales", "Es cierta: no hay dispersión."],
    ],
  },
  {
    q: "Si añadimos a los datos un valor extremo muy grande, ¿qué medida cambia menos?",
    ok: "La mediana",
    why: "Depende de la posición central, no del tamaño de los valores extremos.",
    w: [
      ["La media", "Usa todos los valores y se desplaza hacia el extremo."],
      ["El recorrido", "Depende directamente del máximo."],
      ["La varianza", "El cuadrado de una desviación grande la dispara."],
    ],
  },
]);

// ───────────── Tema 4 ─────────────
function conjunta(r: Rng) {
  const f = ["Norte", "Centro", "Sur"];
  const c = ["Local", "Regional", "Nacional"];
  const t = f.map(() => c.map(() => R(r, 10, 60, 2)));
  const fi = t.map(sum);
  const co = c.map((_, j) => sum(t.map((x) => x[j]!)));
  return {
    f,
    c,
    t,
    fi,
    co,
    N: sum(fi),
    fig: {
      kind: "table" as const,
      head: ["Región \\ Mercado", ...c],
      rows: f.map((a, i) => [a, ...t[i]!.map(String)]),
    },
  };
}

T("condicionada", 4, (r) => {
  const d = conjunta(r);
  const i = R(r, 0, 2);
  const j = R(r, 0, 2);
  const x = d.t[i]![j]!;
  const porFila = r() < 0.5;
  const den = porFila ? d.fi[i]! : d.co[j]!;
  const otro = porFila ? d.co[j]! : d.fi[i]!;
  return {
    ctx: "Empresas según la región en la que están y el mercado en el que operan:",
    fig: d.fig,
    q: porFila
      ? `De las empresas de la región ${d.f[i]}, ¿qué porcentaje opera en el mercado ${d.c[j]!.toLowerCase()}?`
      : `De las empresas que operan en el mercado ${d.c[j]!.toLowerCase()}, ¿qué porcentaje es de la región ${d.f[i]}?`,
    ok: pct(x / den),
    why: `El total es el del grupo que nombra «de las empresas…»: ${den}.`,
    wrong: [
      [pct(x / otro), "Está condicionada al revés: usa el total del otro grupo."],
      [pct(x / d.N), "Es la frecuencia conjunta, sobre el total de empresas."],
      [pct(den / d.N), "Es la frecuencia marginal del grupo."],
      [pct(otro / d.N), "Es la otra frecuencia marginal."],
    ],
    steps: [`${x} / ${den} = ${pct(x / den)}`],
    concept: "Antes de dividir, decide cuál es el total.",
  };
});

T("esperada", 4, (r) => {
  const d = conjunta(r);
  const i = R(r, 0, 2);
  const j = R(r, 0, 2);
  const e = (d.fi[i]! * d.co[j]!) / d.N;
  return {
    ctx: "Empresas según la región en la que están y el mercado en el que operan:",
    fig: d.fig,
    q: `Si las dos variables fueran independientes, ¿cuál sería la frecuencia conjunta de ${d.f[i]} y ${d.c[j]}?`,
    ok: n(e, 2),
    why: "Con independencia, la conjunta es el producto de las marginales dividido por el total.",
    wrong: [
      [n(d.t[i]![j]!, 2), "Es la frecuencia observada, no la esperada."],
      [n(d.N / 9, 2), "Reparte el total por igual entre las casillas."],
      [n(d.fi[i]! / 3, 2), "Reparte la fila por igual entre los mercados."],
      [n(d.co[j]! / 3, 2), "Reparte la columna por igual entre las regiones."],
    ],
    formula: "nᵢⱼ = nᵢ· · n·ⱼ / n",
    steps: [`${d.fi[i]} · ${d.co[j]} / ${d.N} = ${n(e, 2)}`],
  };
});

function sumas(r: Rng) {
  const m = pick(r, [20, 25, 30]);
  const x = R(r, 10, 30, 5);
  const sx2 = R(r, 40, 200, 10);
  const b = (R(r, 3, 24) / 10) * (r() < 0.3 ? -1 : 1);
  const a = R(r, 60, 120, 5);
  const y = a + b * x;
  const sxy = b * sx2;
  const r2v = R(r, 35, 92) / 100;
  const sy2 = Math.round(((b * sxy) / r2v) * 100) / 100;
  const k = m - 1;
  return {
    m,
    x,
    y,
    sx2,
    sy2,
    sxy,
    a,
    b,
    R2: (sxy * sxy) / (sx2 * sy2),
    SX: m * x,
    SY: m * y,
    SXX: k * sx2 + m * x * x,
    SYY: k * sy2 + m * y * y,
    SXY: k * sxy + m * x * y,
  };
}
const recta = (a: number, b: number) =>
  `Ŷ = ${n(a, 2)} ${b < 0 ? "−" : "+"} ${n(Math.abs(b), 2)}·X`;

T("recta_sumas", 4, (r) => {
  const d = sumas(r);
  const inv = d.sxy / d.sy2;
  return {
    ctx: `En ${d.m} tiendas se observan Y = ventas y X = gasto en publicidad: ΣX = ${n(d.SX, 2)}, ΣY = ${n(d.SY, 2)}, ΣXY = ${n(d.SXY, 2)}, ΣX² = ${n(d.SXX, 2)}, ΣY² = ${n(d.SYY, 2)}.`,
    q: "La recta que explica las ventas en función del gasto es:",
    ok: recta(d.a, d.b),
    why: "La pendiente es la covarianza dividida por la varianza de X, y la recta pasa por las medias.",
    wrong: [
      [recta(d.b, d.a), "Intercambia la pendiente y el término independiente."],
      [recta(d.y, d.b), "La ordenada no es la media de Y: hay que restar b·x̄."],
      [
        recta(d.y - inv * d.x, inv),
        "Divide por la varianza de Y: es la pendiente de la otra regresión.",
      ],
      [recta(d.y + d.b * d.x, d.b), "Suma b·x̄ en lugar de restarlo."],
    ],
    formula: "b = S_XY / S²_X,   a = ȳ − b·x̄",
    steps: [
      `x̄ = ${n(d.x)}, ȳ = ${n(d.y, 2)}`,
      `S_XY = (${n(d.SXY, 2)} − ${d.m}·${n(d.x)}·${n(d.y, 2)}) / ${d.m - 1} = ${n(d.sxy, 2)}`,
      `S²_X = (${n(d.SXX, 2)} − ${d.m}·${n(d.x)}²) / ${d.m - 1} = ${n(d.sx2, 2)}`,
      `b = ${n(d.b, 2)};  a = ${n(d.a, 2)}`,
    ],
  };
});

T("r2", 4, (r) => {
  const d = sumas(r);
  const c = Math.sqrt(d.R2) * Math.sign(d.b);
  return {
    ctx: `De una muestra se sabe que S_XY = ${n(d.sxy, 2)}, S²_X = ${n(d.sx2, 2)} y S²_Y = ${n(d.sy2, 2)}.`,
    q: "¿Qué parte de la variación de Y explica la recta de regresión sobre X?",
    ok: pct(d.R2),
    why: "Es el coeficiente de determinación R².",
    wrong: [
      [pct(Math.abs(c)), "Es el coeficiente de correlación r, sin elevar al cuadrado."],
      [pct(1 - d.R2), "Es la parte que queda sin explicar."],
      [pct(Math.abs(d.b) / 10), "La pendiente no mide el ajuste."],
      [pct(d.R2 * d.R2), "Está elevado al cuadrado dos veces."],
    ],
    formula: "R² = S²_XY / (S²_X · S²_Y)",
    steps: [`${n(d.sxy, 2)}² / (${n(d.sx2, 2)} · ${n(d.sy2, 2)}) = ${n(d.R2, 4)}`],
  };
});

T("elegir_x", 4, (r) => {
  const sy2 = R(r, 100, 600, 20);
  const v = [R(r, 5, 80), R(r, 5, 80)];
  const objetivo = shuffle(r, [R(r, 45, 65) / 100, R(r, 72, 93) / 100]);
  const cov = v.map((x, i) => Math.round(Math.sqrt(objetivo[i]! * x * sy2) * 10) / 10);
  const R2 = cov.map((c, i) => (c * c) / (v[i]! * sy2));
  const i = R2[0]! > R2[1]! ? 0 : 1;
  const o = 1 - i;
  const c12 = R(r, -5, 5);
  return {
    ctx: "Matriz de varianzas y covarianzas de X1, X2 e Y:",
    fig: {
      kind: "table",
      head: ["", "X1", "X2", "Y"],
      rows: [
        ["X1", n(v[0]!), n(c12), n(cov[0]!, 1)],
        ["X2", n(c12), n(v[1]!), n(cov[1]!, 1)],
        ["Y", n(cov[0]!, 1), n(cov[1]!, 1), n(sy2)],
      ],
    },
    q: "¿Qué variable elegirías para explicar Y con una recta y qué porcentaje de su variación explicaría?",
    ok: `X${i + 1}, el ${pct(R2[i]!, 1)}`,
    why: "Se elige la de mayor R², no la de mayor covarianza.",
    wrong: [
      [`X${o + 1}, el ${pct(R2[o]!, 1)}`, "Su R² es menor."],
      [
        `X${i + 1}, el ${pct(Math.sqrt(R2[i]!), 1)}`,
        "La variable es correcta, pero el porcentaje es r, no R².",
      ],
      [
        `X${o + 1}, el ${pct(Math.sqrt(R2[o]!), 1)}`,
        "Ni es la variable con mayor R² ni el porcentaje es R².",
      ],
    ],
    formula: "R² = S²_XY / (S²_X · S²_Y)",
    steps: [0, 1].map(
      (k) => `X${k + 1}: ${n(cov[k]!, 1)}² / (${n(v[k]!)} · ${n(sy2)}) = ${n(R2[k]!, 3)}`,
    ),
  };
});

T("prediccion", 4, (r) => {
  const a = R(r, 200, 600, 10);
  const b = R(r, 50, 190) / 10;
  const x = R(r, 20, 90, 5);
  const ok = a + b * x;
  return {
    ctx: `Recta estimada: Ŷ = ${a} + ${n(b, 1)}·X, con Y = comisión (€) y X = ventas (miles de €).`,
    q: `¿Qué comisión se espera con unas ventas de ${n(x * 1000)} €?`,
    ok: `${n(ok, 2)} €`,
    why: `X va en miles, así que X = ${x}.`,
    wrong: [
      [`${n(a + b * x * 1000, 2)} €`, "X está en miles de euros: hay que usar " + x + "."],
      [`${n(b * x, 2)} €`, "Falta el término independiente."],
      [`${n(a * x + b, 2)} €`, "Intercambia la pendiente y el término independiente."],
      [`${n(a + b + x, 2)} €`, "La pendiente multiplica a X, no se suma."],
    ],
    steps: [`${a} + ${n(b, 1)}·${x} = ${n(ok, 2)}`],
  };
});

T("pendiente", 4, (r) => {
  const a = R(r, 200, 600, 10);
  const b = R(r, 50, 190) / 10;
  const R2 = R(r, 55, 92);
  return {
    ctx: `Recta estimada: Ŷ = ${a} + ${n(b, 1)}·X, con Y = comisión (€), X = ventas (miles de €) y R² = ${n(R2 / 100, 2)}.`,
    q: "¿Qué afirmación es CIERTA?",
    ok: `Si las ventas suben 1.000 €, la comisión sube de media ${n(b, 1)} €`,
    why: "La pendiente es la variación media de Y por unidad de X, y una unidad de X son 1.000 €.",
    wrong: [
      [
        `Si las ventas suben 1 €, la comisión sube de media ${n(b, 1)} €`,
        "La unidad de X son miles de euros.",
      ],
      [
        `Si las ventas suben 1.000 €, la comisión sube de media un ${n(b, 1)} %`,
        "La pendiente va en euros, no en porcentaje.",
      ],
      [
        `La recta explica el ${R2} % de la variación de las ventas`,
        "R² se refiere a la variable explicada: la comisión.",
      ],
      [
        `El coeficiente de correlación es ${n(R2 / 100, 2)}`,
        "Ese es R²; r es su raíz con el signo de la pendiente.",
      ],
    ],
  };
});

T("cov_transformada", 4, (r) => {
  const sxy = R(r, 20, 200, 5) * (r() < 0.5 ? -1 : 1);
  const up = R(r, 5, 30, 5);
  const down = R(r, 5, 20, 5);
  const [k, l] = [1 + up / 100, 1 - down / 100];
  const ok = sxy * k * l;
  return {
    ctx: `La covarianza entre X e Y es ${n(sxy)}. X aumenta un ${up} % e Y disminuye un ${down} %.`,
    q: "La nueva covarianza es:",
    ok: n(ok, 2),
    why: "Cada variable aporta su factor de escala una sola vez.",
    wrong: [
      [n(-ok, 2), "Los factores son positivos: el signo no cambia."],
      [n(sxy, 2), "Solo se conserva con cambios de origen (sumar constantes)."],
      [
        n(sxy * k * k * l * l, 2),
        "Los factores se elevan al cuadrado en las varianzas, no en la covarianza.",
      ],
      [n(sxy * (k + l - 1), 2), "Los factores se multiplican, no se suman."],
    ],
    formula: "Cov(aX, bY) = a·b·Cov(X, Y)",
    steps: [`${n(k)} · ${n(l)} · ${n(sxy)} = ${n(ok, 2)}`],
  };
});

TH("t4", 4, [
  {
    q: "¿Qué afirmación sobre el coeficiente de correlación lineal es FALSA?",
    ok: "No puede tomar valores negativos",
    why: "Va de −1 a 1. El que no puede ser negativo es R².",
    w: [
      ["Si X e Y son independientes, vale 0", "Es cierta."],
      ["No depende de las unidades de medida", "Es cierta: por eso se prefiere a la covarianza."],
      ["Tiene el mismo signo que la covarianza", "Es cierta: las desviaciones son positivas."],
      ["Es la covarianza de las variables tipificadas", "Es cierta."],
    ],
  },
  {
    q: "Si la covarianza entre X e Y es cero, se puede asegurar que:",
    ok: "No hay relación lineal entre ellas",
    why: "Puede haber otra relación, por ejemplo una parábola.",
    w: [
      ["Son independientes", "La independencia implica covarianza cero, pero no al revés."],
      ["No hay ninguna relación entre ellas", "Puede haber una relación no lineal."],
      ["La recta de regresión tiene pendiente 1", "La pendiente sería 0."],
    ],
  },
  {
    q: "Una nube de puntos muestra una relación claramente decreciente. ¿Qué resultado es posible?",
    ok: "S_XY = −45, S_X = 6, S_Y = 10",
    why: "r = −45 / 60 = −0,75: relación negativa y dentro de [−1, 1].",
    w: [
      ["S_XY = 45, S_X = 6, S_Y = 10", "La covarianza debe ser negativa."],
      ["S_XY = −45, S_X = −6, S_Y = 10", "Una desviación estándar no puede ser negativa."],
      ["S_XY = −90, S_X = 6, S_Y = 10", "Daría r = −1,5, imposible."],
    ],
  },
]);
