/** Banc de preguntes de Comptabilitat II · temes 1 a 5. Contingut en castellà. */
import { ACC, type AccountCode } from "./accounts";
import {
  asi,
  E,
  eur,
  pc,
  pick,
  R,
  r2,
  createCollector,
  lines,
  type AccountRef,
  type RawLine,
} from "./helpers";

const { T, TH, templates } = createCollector();
export { templates };

/* ───────── Tema 1 · Introducción metodológica ───────── */
TH("t1", 1, [
  {
    q: "¿Qué organismo emite las Normas Internacionales de Información Financiera (NIIF/IFRS)?",
    ok: "El IASB (International Accounting Standards Board).",
    why: "El IASB es el organismo privado internacional que elabora las NIC/NIIF; la Unión Europea las adopta para los grupos cotizados.",
    w: [
      [
        "El FASB (Financial Accounting Standards Board).",
        "El FASB emite los US GAAP, las normas contables de Estados Unidos, no las NIIF.",
      ],
      [
        "El ICAC (Instituto de Contabilidad y Auditoría de Cuentas).",
        "El ICAC es el organismo normalizador español: desarrolla el PGC, pero no emite las NIIF.",
      ],
      [
        "La Comisión Europea.",
        "La Comisión adopta (convalida) las NIIF para la UE, pero no las elabora.",
      ],
      [
        "El Banco de España.",
        "El Banco de España regula la contabilidad de las entidades de crédito, no las NIIF.",
      ],
    ],
    c: "Armonización contable internacional: IASB (NIIF) frente a FASB (US GAAP).",
  },
  {
    q: "La normalización contable consiste en:",
    ok: "Establecer reglas comunes (terminología, criterios y modelos) para que la información contable sea homogénea y comparable.",
    why: "Normalizar es fijar normas comunes de obligado cumplimiento dentro de un ámbito (un país), para que todas las empresas elaboren la información igual.",
    w: [
      [
        "Aproximar las normas contables de distintos países sin imponer reglas comunes.",
        "Eso es la armonización internacional, no la normalización.",
      ],
      [
        "Auditar las cuentas anuales de las empresas.",
        "La auditoría verifica las cuentas; no establece las normas.",
      ],
      [
        "Llevar la contabilidad con un programa informático homologado.",
        "La normalización no se refiere a herramientas informáticas.",
      ],
      [
        "Publicar las cuentas anuales en el Registro Mercantil.",
        "El depósito es una obligación de publicidad, no normalización.",
      ],
    ],
    c: "Normalización (dentro de un país) frente a armonización (entre países).",
  },
  {
    q: "El objetivo de la contabilidad financiera es principalmente:",
    ok: "Suministrar información útil sobre el patrimonio, la situación financiera y los resultados a usuarios externos e internos para la toma de decisiones.",
    why: "La contabilidad financiera elabora información, sobre todo para terceros (inversores, acreedores, Administración), útil para decidir.",
    w: [
      [
        "Calcular el coste de cada producto para fijar precios.",
        "Eso es la contabilidad de costes o de gestión, para uso interno.",
      ],
      [
        "Liquidar los impuestos de la empresa.",
        "La liquidación de impuestos es una consecuencia, no el objetivo de la contabilidad financiera.",
      ],
      [
        "Controlar exclusivamente la tesorería de la empresa.",
        "La tesorería es solo una parte de la información financiera.",
      ],
      [
        "Presentar la información solo a los administradores.",
        "La contabilidad financiera se dirige sobre todo a usuarios externos.",
      ],
    ],
    c: "Objetivo y usuarios de la información contable.",
  },
  {
    q: "¿Qué normas aplican los grupos de sociedades cotizados de la UE en sus cuentas anuales consolidadas?",
    ok: "Las NIIF adoptadas por la Unión Europea.",
    why: "Desde el Reglamento (CE) 1606/2002, los grupos cotizados de la UE consolidan con NIIF-UE.",
    w: [
      ["El PGC de PYMES.", "El PGC de PYMES es para empresas pequeñas y cuentas individuales."],
      ["Los US GAAP.", "Los US GAAP son las normas de Estados Unidos."],
      [
        "Solo el Código de Comercio, sin normas contables específicas.",
        "El Código de Comercio fija obligaciones mercantiles, pero los grupos cotizados aplican NIIF-UE.",
      ],
      [
        "El PGC 2007 sin ninguna adaptación.",
        "Para las cuentas consolidadas de grupos cotizados la norma son las NIIF-UE.",
      ],
    ],
    c: "Armonización contable en la Unión Europea.",
  },
]);

/* ───────── Tema 2 · Reforma contable en la legislación mercantil ───────── */
TH("t2", 2, [
  {
    q: "Según el PGC 2007, ¿qué documentos integran las cuentas anuales de una empresa que aplica el modelo normal?",
    ok: "Balance, cuenta de pérdidas y ganancias, estado de cambios en el patrimonio neto, estado de flujos de efectivo y memoria.",
    why: "El PGC (tercera parte) fija cinco documentos, que forman una unidad. El estado de flujos de efectivo no es obligatorio para quien puede formular balance abreviado.",
    w: [
      [
        "Balance, cuenta de pérdidas y ganancias e informe de gestión.",
        "El informe de gestión acompaña a las cuentas anuales, pero no forma parte de ellas.",
      ],
      [
        "Balance, cuenta de pérdidas y ganancias y memoria, únicamente.",
        "Faltan el estado de cambios en el patrimonio neto y el estado de flujos de efectivo.",
      ],
      [
        "Libro diario, libro de inventarios y balance.",
        "Los libros son registros obligatorios, no cuentas anuales.",
      ],
      [
        "Balance, cuenta de pérdidas y ganancias, memoria e informe de auditoría.",
        "El informe de auditoría lo emite un tercero y no forma parte de las cuentas anuales.",
      ],
    ],
    c: "Cuentas anuales (Código de Comercio y PGC, tercera parte).",
  },
  {
    q: "¿Qué partes del PGC 2007 son de aplicación obligatoria?",
    ok: "El marco conceptual, las normas de registro y valoración y las normas de elaboración de las cuentas anuales.",
    why: "Las tres primeras partes son obligatorias; el cuadro de cuentas (4.ª) y las definiciones y relaciones contables (5.ª) no lo son, salvo en lo que aluden a criterios de las partes obligatorias.",
    w: [
      [
        "Las cinco partes, incluido el cuadro de cuentas.",
        "El cuadro de cuentas (4.ª parte) no es obligatorio.",
      ],
      [
        "Solo el cuadro de cuentas y las definiciones y relaciones contables.",
        "Son precisamente las partes no obligatorias.",
      ],
      [
        "Únicamente las normas de registro y valoración.",
        "También son obligatorios el marco conceptual y las normas de elaboración de cuentas anuales.",
      ],
      [
        "Ninguna: el PGC es una recomendación.",
        "El PGC se aprobó por real decreto y sus tres primeras partes son obligatorias.",
      ],
    ],
    c: "Estructura del PGC 2007 (RD 1514/2007).",
  },
  {
    q: "El Plan General de Contabilidad vigente se aprobó mediante:",
    ok: "El Real Decreto 1514/2007.",
    why: "El PGC se aprobó por RD 1514/2007 (y el PGC de PYMES por RD 1515/2007); se ha modificado después, entre otros, por el RD 1/2021.",
    w: [
      ["El Real Decreto 1515/2007.", "El RD 1515/2007 aprobó el PGC de PYMES."],
      [
        "La Ley de Sociedades de Capital.",
        "La LSC regula las sociedades de capital, no aprueba el PGC.",
      ],
      [
        "Una resolución del ICAC.",
        "El ICAC dicta resoluciones que desarrollan el PGC, pero el PGC se aprobó por real decreto.",
      ],
      [
        "El Código de Comercio.",
        "El Código de Comercio fija los principios mercantiles; el PGC se aprobó aparte, por real decreto.",
      ],
    ],
    c: "Fuentes de la normativa contable española.",
  },
  {
    q: "Según el Código de Comercio, los libros contables obligatorios de todo empresario son:",
    ok: "El libro de inventarios y cuentas anuales y el libro diario.",
    why: "El artículo 25 del Código de Comercio exige el libro de inventarios y cuentas anuales y el libro diario.",
    w: [
      ["El libro mayor y el libro de caja.", "Son libros auxiliares, no obligatorios."],
      ["El libro de actas y el libro registro de socios.", "Son libros societarios, no contables."],
      [
        "Solo el libro diario.",
        "También es obligatorio el libro de inventarios y cuentas anuales.",
      ],
      [
        "El libro de facturas emitidas y recibidas.",
        "Son libros registro a efectos fiscales (IVA), no los libros contables del Código de Comercio.",
      ],
    ],
    c: "Obligaciones contables del empresario (Código de Comercio).",
  },
]);

/* ───────── Tema 3 · Marco conceptual ───────── */
TH("t3", 3, [
  {
    q: "La aplicación sistemática y regular de los requisitos, principios y criterios del marco conceptual del PGC debe conducir a que las cuentas anuales:",
    ok: "Muestren la imagen fiel del patrimonio, de la situación financiera y de los resultados de la empresa.",
    why: "Es el objetivo que fija el marco conceptual: la imagen fiel de los tres aspectos a la vez.",
    w: [
      [
        "Muestren fundamentalmente el resultado de la empresa.",
        "La imagen fiel no se limita al resultado.",
      ],
      [
        "Muestren fundamentalmente el patrimonio.",
        "La imagen fiel incluye también la situación financiera y los resultados.",
      ],
      [
        "Contabilicen las operaciones atendiendo prioritariamente a su forma jurídica.",
        "Es al revés: prevalece el fondo económico sobre la forma jurídica.",
      ],
      [
        "Reflejen el valor de mercado de la empresa.",
        "Las cuentas anuales no pretenden mostrar el valor de mercado de la empresa.",
      ],
    ],
    c: "Imagen fiel (marco conceptual, apartado 1).",
  },
  {
    q: "La comparabilidad de la información financiera, según el marco conceptual del PGC, debe entenderse:",
    ok: "Como la posibilidad de contrastar la información de distintos ejercicios de la misma empresa y de varias empresas, con el mismo tratamiento para transacciones similares.",
    why: "La comparabilidad exige tratamiento homogéneo en el tiempo y entre empresas.",
    w: [
      [
        "Como la capacidad de interpretar la información por parte de un usuario formado e interesado.",
        "Eso describe la claridad.",
      ],
      [
        "Como que toda la información útil para decidir se contiene en la información financiera.",
        "Eso tiene que ver con la integridad, no con la comparabilidad.",
      ],
      [
        "Como una cualidad derivada de la integridad de las cuentas anuales.",
        "La comparabilidad no deriva de la integridad.",
      ],
      [
        "Como la obligación de presentar las cifras en euros.",
        "La moneda de presentación no es la comparabilidad.",
      ],
    ],
    c: "Requisitos de la información: relevancia, fiabilidad, integridad, comparabilidad y claridad.",
  },
  {
    q: "Según el PGC, la vida útil de un activo es:",
    ok: "El período durante el cual la empresa espera utilizar el activo amortizable.",
    why: "La vida útil se mide desde la perspectiva de la empresa: cuánto tiempo prevé usarlo (o el número de unidades que espera obtener).",
    w: [
      [
        "El período en que se espera que un activo pueda ser utilizado por parte de uno o más usuarios.",
        "Esa es la definición de vida económica.",
      ],
      [
        "La vida económica del activo, con la que siempre coincide.",
        "Vida útil y vida económica no tienen por qué coincidir.",
      ],
      [
        "El plazo legal fijado en las tablas fiscales de amortización.",
        "Las tablas fiscales no definen la vida útil contable.",
      ],
      ["El período hasta que el activo se ha amortizado al 50 %.", "No existe esa definición."],
    ],
    c: "Criterios de valoración: vida útil y vida económica.",
  },
  {
    q: "¿Qué principio contable obliga a imputar los ingresos y gastos al ejercicio al que corresponden, con independencia de la fecha de cobro o pago?",
    ok: "El principio de devengo.",
    why: "El devengo imputa los efectos de las transacciones cuando ocurren, no cuando se cobran o pagan.",
    w: [
      [
        "El principio de prudencia.",
        "La prudencia obliga a ser cautos en las estimaciones, no a imputar por período.",
      ],
      [
        "El principio de uniformidad.",
        "La uniformidad obliga a mantener los criterios en el tiempo.",
      ],
      [
        "El principio de no compensación.",
        "La no compensación prohíbe compensar partidas del activo y del pasivo o de gastos e ingresos.",
      ],
      [
        "El principio de empresa en funcionamiento.",
        "Este principio supone que la empresa seguirá su actividad.",
      ],
    ],
    c: "Principios contables del marco conceptual.",
  },
  {
    q: "Según el PGC, las normas contables que deben aplicarse a las inversiones inmobiliarias son las mismas que se aplican:",
    ok: "Al inmovilizado material.",
    why: "El PGC remite las inversiones inmobiliarias a los criterios del inmovilizado material (norma 4.ª).",
    w: [
      [
        "Al inmovilizado intangible.",
        "Las inversiones inmobiliarias son terrenos y construcciones, no intangibles.",
      ],
      [
        "A los activos no corrientes mantenidos para la venta.",
        "Esa norma solo se aplica si el activo se reclasifica para la venta.",
      ],
      [
        "A las inversiones financieras a largo plazo.",
        "Las inversiones inmobiliarias no son activos financieros.",
      ],
      ["A las existencias.", "Solo serían existencias si la empresa se dedica a vender inmuebles."],
    ],
    c: "Clasificación y normas aplicables a las inversiones inmobiliarias.",
  },
  {
    q: "El importe recuperable de un activo es:",
    ok: "El mayor entre su valor razonable menos los costes de venta y su valor en uso.",
    why: "Así lo define el PGC: la empresa elige la mejor opción entre vender el activo o seguir usándolo.",
    w: [
      [
        "El menor entre su valor razonable menos los costes de venta y su valor en uso.",
        "Es el mayor, no el menor.",
      ],
      [
        "Su valor razonable, sin restar los costes de venta.",
        "Hay que restar los costes de venta, y compararlo con el valor en uso.",
      ],
      [
        "Su valor contable neto de amortizaciones.",
        "El valor contable es lo que se compara con el importe recuperable.",
      ],
      ["Su precio de adquisición actualizado con el IPC.", "No existe esa definición en el PGC."],
    ],
    c: "Criterios de valoración: importe recuperable y deterioro.",
  },
  {
    q: "En el PGC 2007, las aportaciones dinerarias realizadas por los propietarios en concepto de capital:",
    ok: "Se registran entre los fondos propios del patrimonio neto.",
    why: "Las aportaciones de los socios son patrimonio neto (fondos propios), no ingresos ni pasivos.",
    w: [
      [
        "Se registran como ingresos del ejercicio.",
        "Las aportaciones de los socios nunca son ingresos.",
      ],
      [
        "Se registran como un pasivo exigible.",
        "Solo serían pasivo si la empresa tuviera que devolverlas.",
      ],
      ["Hacen que el activo varíe proporcionalmente al pasivo exigible.", "No existe esa regla."],
      [
        "Se registran en una cuenta de ajustes por cambios de valor.",
        "Los ajustes por cambios de valor recogen otras variaciones del patrimonio neto.",
      ],
    ],
    c: "Elementos de las cuentas anuales: patrimonio neto.",
  },
  {
    q: "Un pasivo es, según el marco conceptual:",
    ok: "Una obligación actual surgida de sucesos pasados, para cuya extinción la empresa espera desprenderse de recursos que pueden producir beneficios económicos futuros.",
    why: "Es la definición del marco conceptual: obligación actual, nacida de un suceso pasado y que exigirá recursos.",
    w: [
      [
        "Cualquier compromiso futuro de la empresa, aunque no haya surgido de sucesos pasados.",
        "Debe ser una obligación actual nacida de un suceso pasado.",
      ],
      [
        "La parte residual de los activos una vez deducidos los pasivos.",
        "Esa es la definición de patrimonio neto.",
      ],
      [
        "Un incremento del patrimonio neto distinto de las aportaciones de los socios.",
        "Esa es la definición de ingreso.",
      ],
      [
        "Una obligación posible cuya existencia depende de sucesos futuros.",
        "Eso es un pasivo contingente, que no se reconoce en el balance.",
      ],
    ],
    c: "Elementos de las cuentas anuales.",
  },
]);

/* ───────── Tema 4 · Inmovilizado material ───────── */
const VEH: ReadonlyArray<readonly [code: AccountCode, nuevo: string, viejo: string]> = [
  ["218", "una furgoneta", "una camioneta"],
  ["213", "una máquina nueva", "una máquina usada"],
  ["218", "un camión nuevo", "un camión usado"],
];

T("t4_permuta_res", 4, "calculo", (r) => {
  const [, nuevo, viejo] = pick(r, VEH);
  const coste = R(r, 12, 40) * 1000,
    aa = Math.round((coste * R(r, 30, 70, 5)) / 100 / 100) * 100;
  const vc = coste - aa,
    vre = vc + pick(r, [-1, 1]) * R(r, 1, 6) * 1000;
  if (vre <= 500) return null;
  const precio = R(r, 20, 45) * 1000,
    din = precio - vre;
  const res = vre - vc;
  const txt = (x: number) =>
    x > 0 ? "Beneficio de " + E(x) : x < 0 ? "Pérdida de " + E(-x) : "Ni beneficio ni pérdida";
  return {
    ctx: `La empresa CII entrega ${viejo} (coste ${E(coste)}; amortización acumulada ${E(aa)}) a cambio de ${nuevo}, cuyo precio es ${E(precio)}. El vendedor valora lo entregado en ${E(vre)} y el resto se paga en efectivo. La permuta se califica como COMERCIAL. (Se prescinde del IVA.)`,
    q: "El beneficio o pérdida resultante de esta permuta es:",
    ok: txt(res),
    whyOk: `En la permuta comercial el resultado es el valor razonable de lo entregado menos su valor contable: ${E(vre)} − ${E(vc)} = ${txt(res).toLowerCase()}.`,
    wrong: [
      [
        txt(-res),
        "Tiene el signo cambiado: compara el valor razonable con el valor contable en el orden correcto.",
      ],
      [
        txt(vre - coste),
        "Compara con el coste sin restar la amortización acumulada: hay que usar el valor contable.",
      ],
      [
        "No puede haber beneficio ni pérdida en esta permuta",
        "Solo la permuta no comercial no genera resultado; esta es comercial.",
      ],
      [txt(precio - vc - din + 1000), "No sale de ningún criterio del PGC."],
    ],
    concept: "Permuta comercial (NRV 2.ª, 1.3).",
    formula: "Resultado = Valor razonable del entregado − Valor contable del entregado",
    steps: [
      `Valor contable entregado = ${E(coste)} − ${E(aa)} = ${E(vc)}.`,
      `Valor razonable entregado = ${E(vre)}.`,
      `Resultado = ${E(vre)} − ${E(vc)} = ${eur(res)} €.`,
    ],
  };
});

T("t4_permuta_amort", 4, "calculo", (r) => {
  const precio = R(r, 18, 48) * 1000,
    resid = R(r, 1, 4) * 500,
    n = pick(r, [4, 5, 6, 8, 10]);
  const mes = pick<readonly [desde: string, meses: number]>(r, [
    ["1 de abril", 9],
    ["1 de julio", 6],
    ["1 de octubre", 3],
    ["1 de marzo", 10],
    ["1 de septiembre", 4],
  ]);
  const anual = (precio - resid) / n,
    ok = r2((anual * mes[1]) / 12);
  if (Math.abs(anual * 100 - Math.round(anual * 100)) > 1e-9) return null;
  return {
    ctx: `La empresa CII adquiere el ${mes[0]} de 2025, mediante una permuta comercial, un elemento de transporte que entra en el balance por ${E(precio)}. Su vida útil es de ${n} años, su valor residual de ${E(resid)} y se amortiza linealmente.`,
    q: "La amortización del ejercicio 2025 (cierre a 31 de diciembre) es:",
    ok: E(ok),
    whyOk: `Base amortizable (${E(precio)} − ${E(resid)}) / ${n} años = ${E(anual)} al año, por ${mes[1]} meses de uso: ${E(ok)}.`,
    wrong: [
      [
        E(r2(((precio / n) * mes[1]) / 12)),
        "Olvida restar el valor residual de la base amortizable.",
      ],
      [E(anual), "Es la cuota de un año entero: en 2025 solo se usa el bien " + mes[1] + " meses."],
      [E(r2((anual * (mes[1] + 1)) / 12)), "Cuenta un mes de más."],
      [E(r2(precio / n)), "Cuota anual sin residual y sin prorratear."],
    ],
    concept: "Amortización lineal con valor residual y prorrateo temporal.",
    formula: "Cuota = (Coste − Valor residual) / Vida útil × meses / 12",
    steps: [
      `(${E(precio)} − ${E(resid)}) / ${n} = ${E(anual)}`,
      `${E(anual)} × ${mes[1]}/12 = ${E(ok)}`,
    ],
  };
});

T("t4_permuta_as", 4, "asiento", (r) => {
  const [c, nuevo, viejo] = pick(r, VEH);
  const coste = R(r, 20, 60) * 1000,
    aa = Math.round((coste * R(r, 30, 70, 10)) / 100 / 1000) * 1000,
    vc = coste - aa;
  const vre = vc + pick(r, [-1, 1]) * R(r, 1, 5) * 1000,
    din = R(r, 10, 40) * 1000;
  if (vre <= 0) return null;
  const P = vre + din,
    res = vre - vc;
  const D: RawLine[] = [
      [P, [c, ACC[c] + " (nuevo)"]],
      [aa, "281"],
    ],
    H: RawLine[] = [
      [coste, [c, ACC[c] + " (entregado)"]],
      [din, "572"],
    ];
  if (res < 0) D.push([-res, "671"]);
  else H.push([res, "771"]);
  const nc = asi(
    [
      [vc + din, [c, ACC[c] + " (nuevo)"]],
      [aa, "281"],
    ],
    [
      [coste, [c, ACC[c] + " (entregado)"]],
      [din, "572"],
    ],
  );
  const sinDin = asi(
    lines(
      [
        [vre, [c, ACC[c] + " (nuevo)"]],
        [aa, "281"],
      ],
      res < 0 ? [[-res, "671"]] : [],
    ),
    lines([[coste, [c, ACC[c] + " (entregado)"]]], res > 0 ? [[res, "771"]] : []),
  );
  const neto = asi(
    lines([[P, [c, ACC[c] + " (nuevo)"]]], res < 0 ? [[-res, "671"]] : []),
    lines(
      [
        [vc, [c, ACC[c] + " (entregado, neto)"]],
        [din, "572"],
      ],
      res > 0 ? [[res, "771"]] : [],
    ),
  );
  return {
    ctx: `CII entrega ${viejo} (coste ${E(coste)}, amortización acumulada ${E(aa)}, valor razonable ${E(vre)}) y ${E(din)} en efectivo a cambio de ${nuevo}. La permuta es COMERCIAL y el valor razonable de lo recibido no es inferior a lo entregado. (Sin IVA.)`,
    q: "El asiento de la permuta es:",
    ok: asi(D, H),
    whyOk: `Entra por VR entregado + dinero = ${E(vre)} + ${E(din)} = ${E(P)}; se da de baja el bien entregado por su coste y su amortización acumulada, y se reconoce ${res < 0 ? "la pérdida (671)" : "el beneficio (771)"} de ${E(Math.abs(res))}.`,
    wrong: [
      [
        nc,
        "Es el tratamiento de la permuta NO comercial: entra por valor contable + dinero y no hay resultado.",
      ],
      [sinDin, "Olvida el efectivo entregado: el bien nuevo vale lo entregado más el dinero."],
      [
        neto,
        "Hay que dar de baja el coste del bien entregado y su amortización acumulada por separado, no su valor neto.",
      ],
    ],
    concept: "Permuta comercial: valoración del bien recibido y resultado.",
    formula: "Valor de entrada = VR entregado + dinero entregado (límite: VR recibido)",
    steps: [
      `VC entregado = ${E(coste)} − ${E(aa)} = ${E(vc)}`,
      `Valor de entrada = ${E(vre)} + ${E(din)} = ${E(P)}`,
      `Resultado = ${E(vre)} − ${E(vc)} = ${eur(res)} €`,
    ],
  };
});

TH("t4_teo", 4, [
  {
    q: "Cuando se valora inicialmente un activo material recibido en una permuta NO comercial:",
    ok: "Se utiliza el valor contable del bien entregado, con el límite del valor razonable del bien recibido.",
    why: "En la permuta no comercial no hay resultado: el bien recibido entra por el valor contable del entregado (más el dinero pagado), con el límite de su valor razonable.",
    w: [
      [
        "Se utiliza el valor razonable del bien recibido si es mayor que el valor en libros del entregado.",
        "Nunca entra por un valor superior al contable del entregado en una permuta no comercial.",
      ],
      [
        "Se utiliza el valor contable del entregado, reconociendo en resultados la diferencia con el valor razonable del recibido.",
        "En la permuta no comercial no se reconoce resultado.",
      ],
      [
        "Se utiliza el valor razonable del bien entregado, imputando a resultados la diferencia con su valor en libros.",
        "Ese es el criterio de la permuta comercial.",
      ],
    ],
    c: "Permutas: comerciales y no comerciales.",
  },
  {
    q: "Los gastos financieros de la financiación específica de un inmovilizado material:",
    ok: "Se incluyen en su precio de adquisición si devengan antes de su puesta en funcionamiento y el activo necesita más de un año para estar en condiciones de uso.",
    why: "El PGC exige capitalizar los gastos financieros devengados antes de la puesta en condiciones de funcionamiento en activos que necesitan más de un año para estar listos.",
    w: [
      [
        "Se incluyen siempre en el precio de adquisición.",
        "Solo si el activo necesita más de un año y por los intereses anteriores a su puesta en funcionamiento.",
      ],
      [
        "Nunca se incluyen: siempre son gasto del ejercicio.",
        "Para activos que requieren más de un año de preparación se capitalizan.",
      ],
      [
        "Se registran como mayor valor de la deuda.",
        "Los intereses se reconocen en el activo o en resultados, no aumentan la deuda como coste del bien.",
      ],
    ],
    c: "Valoración inicial del inmovilizado material: capitalización de gastos financieros.",
  },
  {
    q: "Los costes de ampliación, modernización o mejora de un inmovilizado material:",
    ok: "Se incorporan al activo si suponen un aumento de su capacidad, productividad o un alargamiento de su vida útil.",
    why: "Solo se activan cuando mejoran el activo (más capacidad, productividad o vida útil); las reparaciones y el mantenimiento son gasto.",
    w: [
      [
        "Se registran siempre como gasto del ejercicio (622).",
        "Solo las reparaciones y la conservación son gasto; las mejoras se activan.",
      ],
      [
        "Se activan siempre, sean mejoras o reparaciones.",
        "Las reparaciones de mantenimiento no se activan.",
      ],
      [
        "Se registran como gastos anticipados (480).",
        "480 sirve para periodificar gastos pagados por adelantado, no para mejoras.",
      ],
    ],
    c: "Costes posteriores del inmovilizado material.",
  },
  {
    q: "Un arrendamiento se califica como financiero cuando:",
    ok: "Se transfieren sustancialmente al arrendatario los riesgos y beneficios inherentes a la propiedad del activo.",
    why: "Es el criterio del PGC (NRV 8.ª): por ejemplo, opción de compra a precio muy inferior al mercado o plazo que cubre casi toda la vida económica.",
    w: [
      [
        "El contrato tiene una duración superior a un año.",
        "La duración por sí sola no lo determina.",
      ],
      [
        "El arrendador es una entidad financiera.",
        "Lo que importa es la transferencia de riesgos y beneficios, no quién es el arrendador.",
      ],
      ["Las cuotas incluyen IVA.", "El IVA no tiene relación con la calificación."],
    ],
    c: "Arrendamiento financiero y operativo (NRV 8.ª).",
  },
]);

T("t4_leasing_alta", 4, "asiento", (r) => {
  const n = pick(r, [3, 4, 5]),
    i = pick(r, [0.04, 0.05, 0.06, 0.07]),
    c = R(r, 30, 90) * 100,
    O = R(r, 10, 40) * 100;
  const fa = (1 - Math.pow(1 + i, -n)) / i,
    va = r2(c * fa + O * Math.pow(1 + i, -n));
  const vr = pick(r, [va, Math.round(va / 100) * 100 + R(r, 2, 9) * 100]);
  const val = Math.min(vr, va),
    tot = c * n + O;
  const L: AccountRef = ["174/524", "Acreedores por arrend. financ. c/p y l/p"];
  return {
    ctx: `El 1 de enero, CII firma un leasing de un elemento de transporte: ${n} cuotas anuales de ${E(c)} pagaderas cada 31 de diciembre y una opción de compra de ${E(O)}, cuyo ejercicio es razonablemente seguro. Tipo de interés: ${pc(i)}. El valor actual de las cuotas y la opción es ${E(va)}; el valor razonable del elemento, ${E(vr)}. (Sin IVA.)`,
    q: "El asiento de la empresa CII en el momento de la firma del contrato es:",
    ok: asi([[val, "218"]], [[val, L]]),
    whyOk: `El activo se registra por el menor entre su valor razonable (${E(vr)}) y el valor actual de los pagos mínimos (${E(va)}), con la deuda por el mismo importe. Los intereses no se registran al inicio: se devengan con el tiempo.`,
    wrong: [
      [
        asi([[tot, "218"]], [[tot, L]]),
        "Suma las cuotas y la opción sin actualizar: incluye intereses futuros que aún no se han devengado.",
      ],
      [
        asi(
          [
            [val, "218"],
            [r2(tot - val), "662"],
          ],
          [[tot, L]],
        ),
        "Registra todos los intereses al inicio: el 662 se va devengando cada año.",
      ],
      [
        asi([[r2(c * fa), "218"]], [[r2(c * fa), L]]),
        "Olvida la opción de compra, que forma parte de los pagos mínimos porque su ejercicio es seguro.",
      ],
    ],
    concept: "Arrendamiento financiero: valoración inicial (NRV 8.ª).",
    formula: "Valor = mín {valor razonable; VA de los pagos mínimos}",
    steps: [
      `VA = ${E(c)} × [1 − (1+${eur(i)})^−${n}] / ${eur(i)} + ${E(O)} × (1+${eur(i)})^−${n} = ${E(va)}`,
      `Mínimo entre ${E(vr)} y ${E(va)} = ${E(val)}`,
    ],
  };
});

T("t4_leasing_amort", 4, "calculo", (r) => {
  const coste = R(r, 12, 60) * 100,
    res = R(r, 1, 4) * 100,
    vu = pick(r, [5, 6, 8, 10]),
    pl = pick(r, [3, 4]);
  const ejer = r() < 0.6;
  const per = ejer ? vu : Math.min(vu, pl),
    ok = r2((coste - res) / per);
  return {
    q: `Una empresa contabiliza como inmovilizado material un bien adquirido en leasing financiero por ${E(coste)}. Su vida útil es de ${vu} años, el contrato dura ${pl} años, su valor residual es de ${E(res)} y ${ejer ? "es razonablemente seguro que se ejercerá" : "NO es razonablemente seguro que se ejerza"} la opción de compra. La cuota de amortización anual, por cuota lineal constante, es:`,
    ok: E(ok),
    whyOk: ejer
      ? `Si se ejercerá la opción, el bien se amortiza en su vida útil: (${E(coste)} − ${E(res)}) / ${vu} = ${E(ok)}.`
      : `Si no es seguro que se ejerza la opción, se amortiza en el menor entre plazo del contrato y vida útil (${per} años): (${E(coste)} − ${E(res)}) / ${per} = ${E(ok)}.`,
    wrong: [
      [
        E(r2((coste - res) / (ejer ? pl : vu))),
        ejer
          ? "Usa la duración del contrato, pero la opción se ejercerá: manda la vida útil."
          : "Usa la vida útil, pero sin opción segura el plazo es el menor entre contrato y vida útil.",
      ],
      [E(r2(coste / per)), "Olvida restar el valor residual."],
      [
        "Al tratarse de una adquisición mediante leasing financiero, no se amortiza ya que no es posible la activación",
        "El leasing financiero se activa y se amortiza como cualquier inmovilizado.",
      ],
      [E(r2(coste / (ejer ? pl : vu))), "Ni resta el residual ni usa el período correcto."],
    ],
    concept: "Amortización del bien en leasing financiero.",
    formula:
      "Cuota = (Coste − Residual) / período (vida útil si se ejercerá la opción; si no, mín {plazo; vida útil})",
    steps: [`Período = ${per} años`, `(${E(coste)} − ${E(res)}) / ${per} = ${E(ok)}`],
  };
});

T("t4_leasing_cuota", 4, "asiento", (r) => {
  const D0 = R(r, 100, 300) * 100,
    i = pick(r, [0.05, 0.06, 0.07, 0.08]),
    c = R(r, 40, 90) * 100;
  const int = r2(D0 * i);
  if (c <= int) return null;
  const pr = r2(c - int);
  return {
    ctx: `La deuda por un leasing financiero es de ${E(D0)} al inicio del año, al ${pc(i)} anual. El 31 de diciembre se paga la cuota anual de ${E(c)} (sin IVA). La deuda ya figura en el corto plazo (524).`,
    q: "El asiento del pago de la cuota es:",
    ok: asi(
      [
        [int, "662"],
        [pr, "524"],
      ],
      [[c, "572"]],
    ),
    whyOk: `Intereses = ${E(D0)} × ${pc(i)} = ${E(int)} (gasto, 662). El resto de la cuota, ${E(pr)}, amortiza principal y reduce la deuda (524).`,
    wrong: [
      [asi([[c, "662"]], [[c, "572"]]), "Toda la cuota no es gasto: solo los intereses."],
      [asi([[c, "524"]], [[c, "572"]]), "Olvida separar los intereses, que son gasto financiero."],
      [
        asi(
          [
            [r2(c * i), "662"],
            [r2(c - c * i), "524"],
          ],
          [[c, "572"]],
        ),
        "Calcula los intereses sobre la cuota; se calculan sobre la deuda pendiente.",
      ],
    ],
    concept: "Arrendamiento financiero: pago de cuotas.",
    formula: "Intereses = Deuda pendiente × i;  Principal = Cuota − Intereses",
    steps: [`${E(D0)} × ${pc(i)} = ${E(int)}`, `${E(c)} − ${E(int)} = ${E(pr)}`],
  };
});

T("t4_leasing_opcion", 4, "asiento", (r) => {
  const O = R(r, 10, 50) * 100,
    iva = r2(O * 0.21);
  return {
    ctx: `CII ejerce la opción de compra de un elemento de transporte en leasing financiero, por ${E(O)} más IVA del 21 % deducible. La deuda por la opción está en el corto plazo.`,
    q: "El asiento que realiza CII en el momento de ejercer la opción de compra es:",
    ok: asi(
      [
        [O, "524"],
        [iva, "472"],
      ],
      [[r2(O + iva), "572"]],
    ),
    whyOk:
      "El pago de la opción cancela la deuda pendiente con la entidad (524); el bien ya está en el activo desde el inicio. El IVA de la opción es deducible (472).",
    wrong: [
      [asi([[O, "524"]], [[O, "572"]]), "Falta el IVA soportado, que se paga con la opción."],
      [
        asi([[O, "218"]], [[O, "572"]]),
        "El bien ya se activó al firmar el contrato: no se vuelve a cargar a 218.",
      ],
      [
        asi(
          [[r2(O + iva), "662"]],
          [[r2(O + iva), ["174/524", "Acreedores por arrend. financ. c/p y l/p"]]],
        ),
        "La opción no es un gasto financiero.",
      ],
    ],
    concept: "Arrendamiento financiero: ejercicio de la opción de compra.",
    formula: "Pago = opción + IVA",
    steps: [`IVA = ${E(O)} × 21 % = ${E(iva)}`, `Pago total = ${E(r2(O + iva))}`],
  };
});

T("t4_deterioro", 4, "calculo", (r) => {
  const coste = R(r, 50, 200) * 1000,
    vu = pick(r, [20, 25, 40, 50]),
    a = R(r, 5, Math.floor(vu / 2));
  const q = coste / vu;
  if (q !== Math.round(q)) return null;
  const vc = coste - q * a;
  const vuso = Math.round((vc * R(r, 70, 95)) / 100 / 1000) * 1000,
    vrcv = vuso - R(r, 1, 3) * 1000;
  const rec = Math.max(vuso, vrcv),
    det = vc - rec;
  if (det <= 0) return null;
  const t = (x: number, y: number) =>
    `Amortizar el inmovilizado por ${E(x)} y ${y > 0 ? "contabilizar un deterioro de su valor por " + E(y) : "no reconocer ningún deterioro"}.`;
  return {
    q: `Una empresa tiene un inmovilizado adquirido hace ${a} años por ${E(coste)}, con una vida útil de ${vu} años y amortización lineal. Al cierre del ejercicio (después de amortizar este año), su valor en uso es de ${E(vuso)} y su valor razonable menos costes de venta de ${E(vrcv)}. ¿Qué debe registrar la empresa al cierre?`,
    ok: t(q, det),
    whyOk: `Cuota: ${E(coste)} / ${vu} = ${E(q)}. Valor contable tras ${a} años: ${E(coste)} − ${E(q * a)} = ${E(vc)}. Importe recuperable = el mayor (${E(rec)}). Deterioro: ${E(vc)} − ${E(rec)} = ${E(det)}.`,
    wrong: [
      [
        t(q, vc - Math.min(vuso, vrcv)),
        "Usa el menor de los dos valores; el importe recuperable es el mayor.",
      ],
      [
        t(q, coste - rec),
        "Compara con el coste: hay que compararlo con el valor contable (coste − amortización acumulada).",
      ],
      [t(q, 0), "El valor contable supera al importe recuperable: hay deterioro."],
      [t(q * 2, det), "La cuota anual está mal calculada."],
    ],
    concept: "Deterioro del inmovilizado material (NRV 2.ª, 2.2).",
    formula: "Deterioro = Valor contable − máx {VR − costes de venta; valor en uso}",
    steps: [
      `Cuota = ${E(q)}; amortización acumulada = ${E(q * a)}`,
      `Valor contable = ${E(vc)}`,
      `Importe recuperable = máx(${E(vrcv)}; ${E(vuso)}) = ${E(rec)}`,
      `Deterioro = ${E(det)}`,
    ],
  };
});

T("t4_deterioro_as", 4, "asiento", (r) => {
  const vc = R(r, 20, 90) * 1000,
    vu = vc - R(r, 2, 15) * 1000;
  const det = vc - vu;
  return {
    ctx: `Al cierre del ejercicio, CII estima que el valor en uso de una máquina es de ${E(vu)} y su valor razonable menos costes de venta es inferior. Su valor contable, una vez practicada la amortización anual, es de ${E(vc)}.`,
    q: "El asiento que realizará CII por el deterioro de valor de la máquina es:",
    ok: asi([[det, "691"]], [[det, "291"]]),
    whyOk: `Importe recuperable = valor en uso (${E(vu)}), mayor que el valor razonable neto. Deterioro = ${E(vc)} − ${E(vu)} = ${E(det)}: gasto 691 contra la corrección 291.`,
    wrong: [
      [
        asi([[det, "291"]], [[det, "791"]]),
        "Es una reversión de deterioro: aquí el valor ha bajado.",
      ],
      [
        asi([[det, "671"]], [[det, "213"]]),
        "El 671 es para pérdidas por baja o venta; el deterioro reversible va a 691/291.",
      ],
      [
        asi([[r2(det / 2), "691"]], [[r2(det / 2), "291"]]),
        "Calcula mal el importe del deterioro.",
      ],
    ],
    concept: "Registro del deterioro del inmovilizado material.",
    formula: "Deterioro = Valor contable − Importe recuperable",
    steps: [`${E(vc)} − ${E(vu)} = ${E(det)}`],
  };
});

T("t4_estimacion", 4, "calculo", (r) => {
  const coste = R(r, 60, 200) * 1000,
    n = pick(r, [8, 10, 12]),
    res = R(r, 0, 4) * 5000,
    a = R(r, 2, 4);
  const q0 = (coste - res) / n;
  if (q0 !== Math.round(q0)) return null;
  const vc = coste - q0 * a,
    rest = R(r, 2, 6),
    res2 = pick(r, [res, res + 5000]);
  const ok = r2((vc - res2) / rest);
  return {
    q: `Una máquina costó ${E(coste)}, con vida útil de ${n} años y valor residual de ${E(res)} (amortización lineal). Tras ${a} años, la empresa estima que le quedan ${rest} años de vida útil y que el valor residual será de ${E(res2)}. La nueva cuota anual es:`,
    ok: E(ok),
    whyOk: `Es un cambio de estimación: se aplica hacia el futuro sobre el valor contable actual. VC = ${E(coste)} − ${a} × ${E(q0)} = ${E(vc)}; nueva cuota = (${E(vc)} − ${E(res2)}) / ${rest} = ${E(ok)}.`,
    wrong: [
      [
        E(r2((coste - res2) / rest)),
        "Parte del coste original: hay que partir del valor contable actual.",
      ],
      [
        E(r2((coste - res2) / (a + rest))),
        "Recalcula toda la vida como si fuera un error; el cambio de estimación es prospectivo.",
      ],
      [E(r2(vc / rest)), "Olvida restar el nuevo valor residual."],
      [E(q0), "Mantiene la cuota antigua, pero la estimación ha cambiado."],
    ],
    concept: "Cambio de estimación contable (NRV 22.ª): efecto prospectivo.",
    formula: "Nueva cuota = (Valor contable − nuevo residual) / vida útil restante",
    steps: [
      `Cuota inicial = ${E(q0)}`,
      `VC = ${E(vc)}`,
      `(${E(vc)} − ${E(res2)}) / ${rest} = ${E(ok)}`,
    ],
  };
});

T("t4_error", 4, "asiento", (r) => {
  const bien = R(r, 3, 10) * 2000,
    dif = bien;
  return {
    ctx: `En el ejercicio actual, CII descubre que en un ejercicio anterior se olvidó contabilizar la amortización de una máquina por ${E(dif)}. El error es material.`,
    q: "El asiento para corregir el error es:",
    ok: asi([[dif, "113"]], [[dif, "281"]]),
    whyOk:
      "Los errores de ejercicios anteriores se corrigen de forma retroactiva contra el patrimonio neto (reservas, 113), no contra el resultado del ejercicio.",
    wrong: [
      [
        asi([[dif, "681"]], [[dif, "281"]]),
        "Cargar 681 llevaría a resultados del ejercicio actual un gasto de otro ejercicio.",
      ],
      [
        asi([[dif, "129"]], [[dif, "281"]]),
        "El ajuste va a reservas, no a la cuenta de resultado del ejercicio.",
      ],
      [asi([[dif, "691"]], [[dif, "291"]]), "No es un deterioro: es amortización omitida."],
    ],
    concept: "Corrección de errores (NRV 22.ª).",
    steps: ["Error de ejercicios anteriores → ajuste retroactivo a reservas."],
  };
});
TH("t4_error_t", 4, [
  {
    q: "El ajuste provocado por errores imputables a la empresa se debe registrar atendiendo a lo siguiente:",
    ok: "Se aplicará de forma retroactiva y su efecto se calculará desde el ejercicio más antiguo para el que se disponga de información, imputándose el ajuste al patrimonio neto a través de una partida de reservas.",
    why: "La NRV 22.ª trata los errores igual que los cambios de criterio: retroactivamente y contra reservas.",
    w: [
      [
        "Se debe calcular el importe del error y se imputará a la cuenta de resultados siempre.",
        "Los errores de ejercicios anteriores no se llevan a resultados.",
      ],
      [
        "Por aplicación del principio de importancia relativa, nunca será necesario registrarlo.",
        "Si el error es significativo hay que corregirlo.",
      ],
      [
        "Su efecto se calculará a partir del ejercicio en que se conoció el error, imputándose el ajuste a pérdidas y ganancias.",
        "Eso es el tratamiento de los cambios de estimación, no de los errores.",
      ],
    ],
    c: "Cambios de criterio, errores y estimaciones (NRV 22.ª).",
  },
]);

T("t4_venta", 4, "asiento", (r) => {
  const coste = R(r, 20, 80) * 1000,
    aa = Math.round((coste * R(r, 40, 80, 10)) / 100 / 1000) * 1000,
    vc = coste - aa;
  const p = vc + pick(r, [-1, 1]) * R(r, 1, 5) * 1000;
  if (p <= 0) return null;
  const iva = r2(p * 0.21),
    res = p - vc;
  const D: RawLine[] = [
      [r2(p + iva), "572"],
      [aa, "281"],
    ],
    H: RawLine[] = [
      [coste, "213"],
      [iva, "477"],
    ];
  if (res < 0) D.push([-res, "671"]);
  else H.push([res, "771"]);
  const sinIva = asi(
    lines(
      [
        [p, "572"],
        [aa, "281"],
      ],
      res < 0 ? [[-res, "671"]] : [],
    ),
    lines([[coste, "213"]], res > 0 ? [[res, "771"]] : []),
  );
  const sobreCoste = asi(
    lines([[r2(p + iva), "572"]], p < coste ? [[coste - p, "671"]] : []),
    lines(
      [
        [coste, "213"],
        [iva, "477"],
      ],
      p > coste ? [[p - coste, "771"]] : [],
    ),
  );
  const ivaS = asi(
    D,
    H.map(([x, c]): RawLine => [x, c === "477" ? "472" : c]),
  );
  return {
    ctx: `CII vende una máquina (coste ${E(coste)}, amortización acumulada ${E(aa)}) por ${E(p)} más IVA del 21 %, cobrados por banco. La amortización del año ya está registrada.`,
    q: "El asiento de la venta es:",
    ok: asi(D, H),
    whyOk: `Se da de baja el coste (${E(coste)}) y la amortización acumulada (${E(aa)}); el IVA repercutido es ${E(iva)}; ${res < 0 ? "pérdida" : "beneficio"} = ${E(p)} − ${E(vc)} = ${E(Math.abs(res))}.`,
    wrong: [
      [sinIva, "Olvida el IVA repercutido de la venta."],
      [
        sobreCoste,
        "No da de baja la amortización acumulada: el resultado se calcula sobre el valor contable.",
      ],
      [ivaS, "El IVA de una venta es repercutido (477), no soportado."],
    ],
    concept: "Baja de inmovilizado por venta.",
    formula: "Resultado = Precio de venta − Valor contable",
    steps: [
      `VC = ${E(coste)} − ${E(aa)} = ${E(vc)}`,
      `Resultado = ${E(p)} − ${E(vc)} = ${eur(res)} €`,
      `IVA = ${E(iva)}`,
    ],
  };
});

T("t4_mejora", 4, "asiento", (r) => {
  const m = R(r, 3, 12) * 1000,
    rep = R(r, 5, 20) * 100,
    ivm = r2(m * 0.21),
    ivr = r2(rep * 0.21);
  return {
    ctx: `Una empresa externa realiza en una máquina de CII unos trabajos que aumentan su productividad, por ${E(m)} + IVA del 21 %. Aprovechando la actuación, CII le encarga que deje la máquina en perfecto estado de conservación, por ${E(rep)} + IVA. Las facturas se pagan al contado.`,
    q: "El asiento que realiza CII es:",
    ok: asi(
      [
        [m, "213"],
        [rep, "622"],
        [r2(ivm + ivr), "472"],
      ],
      [[r2(m + rep + ivm + ivr), "572"]],
    ),
    whyOk: `La mejora (${E(m)}) aumenta la productividad y se activa en 213; la conservación (${E(rep)}) es gasto de reparación (622). IVA: ${E(r2(ivm + ivr))}.`,
    wrong: [
      [
        asi(
          [
            [m + rep, "213"],
            [r2(ivm + ivr), "472"],
          ],
          [[r2(m + rep + ivm + ivr), "572"]],
        ),
        "Activa también la conservación, que es un gasto.",
      ],
      [
        asi(
          [
            [m + rep, "213"],
            [r2(ivm + ivr), "472"],
          ],
          [
            [m + rep, "731"],
            [r2(ivm + ivr), "572"],
          ],
        ),
        "El 731 es para trabajos hechos por la propia empresa; aquí los hace una empresa externa.",
      ],
      [
        asi(
          [
            [m + rep, "622"],
            [r2(ivm + ivr), "472"],
          ],
          [[r2(m + rep + ivm + ivr), "572"]],
        ),
        "La mejora que aumenta la productividad no es gasto: se activa.",
      ],
    ],
    concept: "Costes posteriores: mejoras (se activan) frente a reparaciones (gasto).",
    steps: [`Activo: ${E(m)}; gasto: ${E(rep)}; IVA: ${E(ivm)} + ${E(ivr)} = ${E(r2(ivm + ivr))}`],
  };
});

T("t4_trabajos", 4, "asiento", (r) => {
  const c = R(r, 10, 60) * 1000;
  return {
    ctx: `CII ha construido con su propio personal y materiales una instalación para su fábrica. Los costes, ya contabilizados por naturaleza durante el año, ascienden a ${E(c)}. Al cierre se activa la instalación.`,
    q: "El asiento de activación es:",
    ok: asi([[c, "212"]], [[c, "731"]]),
    whyOk:
      "Los gastos se contabilizaron por naturaleza; al activar el bien construido por la empresa se carga el activo y se abona el ingreso 731 Trabajos realizados para el inmovilizado material, que compensa esos gastos.",
    wrong: [
      [
        asi([[c, "212"]], [[c, "572"]]),
        "No hay nuevo pago: los costes ya se pagaron y registraron como gastos.",
      ],
      [asi([[c, "212"]], [[c, "730"]]), "El 730 es para el inmovilizado intangible."],
      [asi([[c, "212"]], [[c, "701"]]), "No es una venta: el bien se queda en la empresa."],
    ],
    concept: "Inmovilizado construido por la propia empresa (coste de producción).",
  };
});

/* ───────── Tema 5 · Inmovilizado intangible ───────── */
T("t5_fc_calc", 5, "calculo", (r) => {
  const act = R(r, 30, 90) * 10000,
    pas = R(r, 5, 25) * 10000,
    fc = R(r, 3, 20) * 10000,
    P = act - pas + fc;
  return {
    ctx: `CII adquiere un negocio por ${E(P)}. Los activos identificables adquiridos tienen un valor razonable de ${E(act)} (valor contable en libros del vendedor: ${E(act - 40000)}) y los pasivos asumidos, de ${E(pas)}.`,
    q: "El fondo de comercio que debe registrar CII es:",
    ok: E(fc),
    whyOk: `Fondo de comercio = precio − (VR activos − VR pasivos) = ${E(P)} − (${E(act)} − ${E(pas)}) = ${E(fc)}.`,
    wrong: [
      [E(P - act), "Olvida restar los pasivos asumidos."],
      [
        E(P - (act - 40000 - pas)),
        "Usa los valores contables del vendedor; hay que usar valores razonables.",
      ],
      [E(P - act - pas), "Resta los pasivos en lugar de sumarlos a la diferencia."],
      [
        "No se registra fondo de comercio porque no es un activo identificable",
        "El fondo de comercio adquirido en una combinación de negocios sí se registra.",
      ],
    ],
    concept: "Fondo de comercio (NRV 6.ª y 19.ª).",
    formula: "Fondo de comercio = Precio − (VR activos identificables − VR pasivos asumidos)",
    steps: [
      `Patrimonio neto razonable = ${E(act)} − ${E(pas)} = ${E(act - pas)}`,
      `${E(P)} − ${E(act - pas)} = ${E(fc)}`,
    ],
  };
});

TH("t5_teo", 5, [
  {
    q: "En relación con la amortización del fondo de comercio:",
    ok: "Se amortiza durante su vida útil, que se presume, salvo prueba en contrario, de 10 años, con recuperación lineal.",
    why: "Desde el RD 602/2016 el fondo de comercio se amortiza; si su vida útil no puede estimarse con fiabilidad se presume de 10 años.",
    w: [
      [
        "Como su vida útil es definida, queda a criterio de la empresa amortizarlo o no.",
        "La amortización es obligatoria.",
      ],
      [
        "Se amortiza en 5 años, ampliables a 20 si se justifica en la memoria.",
        "No existe esa regla en el PGC vigente.",
      ],
      [
        "Como su vida útil es indefinida, no se amortiza en ningún caso.",
        "Era el criterio antes de 2016; ya no está vigente.",
      ],
    ],
    c: "Fondo de comercio: amortización.",
  },
  {
    q: "Una empresa registró un deterioro del fondo de comercio en X1. En X2 comprueba que se ha restablecido su valor. En X2 contabilizará:",
    ok: "Ningún abono ni cargo, puesto que no cabe la reversión del deterioro del fondo de comercio.",
    why: "Las correcciones por deterioro del fondo de comercio son irreversibles.",
    w: [
      [
        'Un abono en la cuenta "Reversión del deterioro del inmovilizado intangible".',
        "No cabe la reversión del deterioro del fondo de comercio.",
      ],
      [
        'Un abono en la cuenta "Reversión del deterioro del fondo de comercio".',
        "Esa reversión no está permitida.",
      ],
      [
        'Un cargo en la cuenta "Fondo de comercio".',
        "No se puede revalorizar el fondo de comercio.",
      ],
    ],
    c: "Fondo de comercio: deterioro irreversible.",
  },
  {
    q: "Los gastos de investigación, según el PGC:",
    ok: "Son gastos del ejercicio, aunque pueden activarse si se cumplen las condiciones de la norma (proyecto individualizado, coste claramente establecido y éxito técnico y económico).",
    why: "La norma general es gasto; pueden activarse (200) si se cumplen las condiciones, y se amortizan en un máximo de 5 años.",
    w: [
      [
        "Se activan siempre en la cuenta 201 Desarrollo.",
        "La investigación va a 200, y solo si se cumplen las condiciones.",
      ],
      ["No pueden activarse en ningún caso.", "Pueden activarse si cumplen las condiciones."],
      ["Se registran como fondo de comercio.", "No tienen relación con el fondo de comercio."],
    ],
    c: "Investigación y desarrollo (NRV 6.ª).",
  },
  {
    q: "Cuando el deterioro de una unidad generadora de efectivo (UGE) que incluye fondo de comercio:",
    ok: "Se imputa en primer lugar al fondo de comercio y, si sobra, al resto de activos de la UGE en proporción a su valor contable.",
    why: "El PGC asigna primero el deterioro al fondo de comercio de la UGE.",
    w: [
      [
        "Se reparte entre todos los activos de la UGE en proporción a su valor contable, incluido el fondo de comercio.",
        "Primero se imputa entero al fondo de comercio.",
      ],
      ["Se imputa solo a los activos materiales.", "El fondo de comercio va primero."],
      [
        "No se reconoce, porque el fondo de comercio no se deteriora.",
        "El fondo de comercio sí se deteriora.",
      ],
    ],
    c: "Deterioro de unidades generadoras de efectivo.",
  },
  {
    q: "Los bienes que deben revertir a la Administración al terminar una concesión administrativa se amortizan:",
    ok: "En el menor entre su vida útil y el plazo de la concesión.",
    why: "Como la empresa solo los usará hasta que acabe la concesión, el plazo de amortización no puede superarla.",
    w: [
      [
        "Siempre en su vida útil.",
        "Si revierten antes, solo se usarán durante el plazo de la concesión.",
      ],
      [
        "No se amortizan, porque no son propiedad de la empresa.",
        "Se activan y amortizan mientras se usan.",
      ],
      ["En el mayor entre su vida útil y el plazo de la concesión.", "Es el menor, no el mayor."],
    ],
    c: "Concesiones administrativas.",
  },
]);

T("t5_uge", 5, "calculo", (r) => {
  const c1 = R(r, 300, 600) * 1000,
    c2 = R(r, 100, 250) * 1000 + R(r, 0, 9) * 100,
    fc = R(r, 50, 120) * 1000 + 500;
  const vc = c1 + c2 + fc,
    det = R(r, 20, fc / 1000 - 5) * 1000 + pick(r, [0, 500]);
  const vr = vc - det,
    vu = vr - R(r, 2, 9) * 1000 - 400;
  return {
    ctx: `La sociedad CII tiene una unidad generadora de efectivo (UGE) formada por construcciones (valor contable ${E(c1)}), instalaciones técnicas (${E(c2)}) y un fondo de comercio (${E(fc)}). A 31 de diciembre, el valor razonable menos costes de venta de la UGE es ${E(vr)} y su valor en uso ${E(vu)}.`,
    q: "El importe del deterioro de valor de la UGE a 31 de diciembre es:",
    ok: E(det),
    whyOk: `Valor contable de la UGE: ${E(vc)}. Importe recuperable = el mayor (${E(vr)}). Deterioro: ${E(vc)} − ${E(vr)} = ${E(det)}.`,
    wrong: [
      [
        E(vc - vu),
        "Usa el valor en uso, que es el menor: el importe recuperable es el mayor de los dos.",
      ],
      [E(vr - vu), "Es la diferencia entre los dos valores, no el deterioro."],
      [
        "El valor razonable de la UGE es superior a su valor en uso, por lo que no hay deterioro de valor",
        "Lo que se compara es el importe recuperable con el valor contable, que es mayor.",
      ],
      [
        E(fc),
        "El deterioro no es todo el fondo de comercio, sino la diferencia entre valor contable e importe recuperable.",
      ],
    ],
    concept: "Deterioro de una UGE con fondo de comercio.",
    formula: "Deterioro = Valor contable UGE − máx {VR − costes de venta; valor en uso}",
    steps: [
      `VC = ${E(c1)} + ${E(c2)} + ${E(fc)} = ${E(vc)}`,
      `Importe recuperable = ${E(vr)}`,
      `Deterioro = ${E(det)} (se imputa primero al fondo de comercio, que es de ${E(fc)})`,
    ],
  };
});

T("t5_patente", 5, "asiento", (r) => {
  const inv = R(r, 20, 50) * 1000,
    am = R(r, 1, 6) * 500,
    des = R(r, 10, 40) * 1000,
    g = R(r, 5, 30) * 100;
  const p = inv - am + des + g;
  return {
    ctx: `CII contrató el desarrollo de una nueva técnica de envasado. Una vez acabado el proyecto, inscribe la patente con un coste de registro de ${E(g)}. En contabilidad figuran: (200) Investigación, saldo deudor ${E(inv)}; (2800) Amort. acumulada de investigación, saldo acreedor ${E(am)}; (201) Desarrollo, saldo deudor ${E(des)}.`,
    q: "El asiento para la activación de la patente es:",
    ok: asi(
      [
        [p, "203"],
        [am, "2800"],
      ],
      [
        [inv, "200"],
        [des, "201"],
        [g, "572"],
      ],
    ),
    whyOk: `Se traspasan a 203 la investigación y el desarrollo activados, se da de baja su amortización acumulada y se suman los costes de registro: ${E(inv)} − ${E(am)} + ${E(des)} + ${E(g)} = ${E(p)}.`,
    wrong: [
      [
        asi(
          [[des + g, "203"]],
          [
            [des, "201"],
            [g, "572"],
          ],
        ),
        "Olvida traspasar la investigación activada.",
      ],
      [
        asi(
          [
            [inv - am + g, "203"],
            [am, "2800"],
          ],
          [
            [inv, "200"],
            [g, "572"],
          ],
        ),
        "Olvida traspasar el desarrollo.",
      ],
      [
        asi(
          [
            [inv - am + des, "203"],
            [am, "2800"],
            [g, "113"],
          ],
          [
            [inv, "200"],
            [des, "201"],
            [g, "572"],
          ],
        ),
        "Los costes de registro forman parte del coste de la patente; no van contra reservas.",
      ],
    ],
    concept: "Propiedad industrial a partir de I+D activados.",
    formula: "203 = Investigación + Desarrollo − Amort. acumulada + costes de registro",
    steps: [`${E(inv)} − ${E(am)} + ${E(des)} + ${E(g)} = ${E(p)}`],
  };
});

T("t5_software", 5, "asiento", (r) => {
  const p = R(r, 10, 80) * 1000,
    iva = r2(p * 0.21);
  return {
    ctx: `El 1 de julio, CII compra un paquete de software de gestión por ${E(p)} más IVA del 21 % (deducible), que paga al contado. Se instala ese mismo día.`,
    q: "El asiento de la compra del software es:",
    ok: asi(
      [
        [p, "206"],
        [iva, "472"],
      ],
      [[r2(p + iva), "572"]],
    ),
    whyOk:
      "El software es inmovilizado intangible (206); el IVA deducible va a 472 y no forma parte del coste.",
    wrong: [
      [
        asi(
          [
            [p, "217"],
            [iva, "472"],
          ],
          [[r2(p + iva), "572"]],
        ),
        "El 217 es para equipos informáticos (hardware); el software va a 206.",
      ],
      [
        asi([[r2(p + iva), "206"]], [[r2(p + iva), "572"]]),
        "El IVA deducible no es mayor coste del software.",
      ],
      [
        asi([[r2(p + iva), "217"]], [[r2(p + 2 * iva), "572"]]),
        "Cuenta equivocada y total mal calculado.",
      ],
    ],
    concept: "Aplicaciones informáticas (206).",
  };
});

T("t5_software_det", 5, "asiento", (r) => {
  const p = R(r, 20, 80) * 1000,
    n = pick(r, [4, 5]),
    m = pick(r, [6, 9, 3]);
  const am = r2(((p / n) * m) / 12),
    vc = p - am,
    vu = vc - R(r, 1, 4) * 1000,
    det = vc - vu;
  return {
    ctx: `CII adquirió un software por ${E(p)}, que empezó a funcionar hace ${m} meses. Se amortiza linealmente en ${n} años. Al cierre del ejercicio su valor en uso es de ${E(vu)} (superior a su valor razonable neto).`,
    q: "El asiento para reflejar la pérdida por deterioro del inmovilizado intangible en el ejercicio es:",
    ok: asi([[det, "690"]], [[det, "290"]]),
    whyOk: `Amortización del año: ${E(p)} / ${n} × ${m}/12 = ${E(am)}. Valor contable: ${E(vc)}. Deterioro: ${E(vc)} − ${E(vu)} = ${E(det)}.`,
    wrong: [
      [
        asi([[p - vu, "690"]], [[p - vu, "290"]]),
        "Compara con el coste sin restar la amortización del año.",
      ],
      [asi([[det, "290"]], [[det, "790"]]), "Es una reversión: aquí el valor ha bajado."],
      [
        asi(
          [[r2(p - p / n - vu) > 0 ? r2(p - p / n - vu) : det + 1000, "690"]],
          [[r2(p - p / n - vu) > 0 ? r2(p - p / n - vu) : det + 1000, "290"]],
        ),
        "Amortiza un año entero en lugar de los meses de uso.",
      ],
    ],
    concept: "Deterioro del inmovilizado intangible.",
    formula: "Deterioro = (Coste − Amortización) − Importe recuperable",
    steps: [`Amortización = ${E(am)}`, `VC = ${E(vc)}`, `Deterioro = ${E(det)}`],
  };
});

T("t5_traspaso", 5, "calculo", (r) => {
  const p = R(r, 10, 60) * 1000,
    plazo = pick(r, [4, 5, 8]),
    pro = pick(r, [0, 3, 5]);
  const seg = pro > 0 && r() < 0.5,
    per = plazo + (seg ? pro : 0),
    ok = r2(p / per);
  return {
    q: `Se pagan ${E(p)} por el traspaso de un local con un contrato de arrendamiento de ${plazo} años${pro ? `, prorrogable ${pro} años más (prórroga ${seg ? "razonablemente segura" : "que no es razonablemente segura"})` : ""}. La amortización anual de los derechos de traspaso es:`,
    ok: E(ok),
    whyOk: `Se amortiza en el plazo del contrato${seg ? " más la prórroga, porque es razonablemente segura" : ""}: ${E(p)} / ${per} = ${E(ok)}.`,
    wrong: [
      [
        E(r2(p / (seg ? plazo : plazo + (pro || 2)))),
        seg
          ? "No cuenta la prórroga segura."
          : "Cuenta una prórroga que no es segura (o inexistente).",
      ],
      [E(r2(p / 10)), "Aplica 10 años por defecto, pero aquí el plazo del contrato es conocido."],
      [
        "No se amortiza, porque es un derecho de duración indefinida",
        "Los derechos de traspaso se amortizan.",
      ],
      [E(r2((p / 5) * 1.21)), "Incluye el IVA y aplica 5 años sin justificación."],
    ],
    concept: "Derechos de traspaso (205): amortización.",
    formula: "Cuota = Coste / plazo del arrendamiento (con prórrogas seguras)",
    steps: [`Período = ${per} años`, `${E(p)} / ${per} = ${E(ok)}`],
  };
});
