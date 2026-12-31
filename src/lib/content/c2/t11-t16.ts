/** Banc de preguntes de Comptabilitat II · temes 11 a 16. Contingut en castellà. */
import { asi, E, eur, pc, pick, R, r2, createCollector, type RawLine, type Rng } from "./helpers";

const { T, TH, templates } = createCollector();
export { templates };

/* ───────── Tema 11 · Provisiones ───────── */
T("t11_dotacion", 11, "asiento", (r) => {
  const est = R(r, 20, 60) * 1000,
    real = est - R(r, 3, 15) * 1000;
  return {
    ctx: `El 1 de diciembre, por un temporal, una balsa de residuos de CII se rompe y contamina un río. Para evitar sanciones, la limpieza (estimada por peritos en ${E(est)}) se realizará en febrero del año siguiente. Finalmente costará ${E(real)} + IVA.`,
    q: "El asiento del 1 de diciembre para reflejar la provisión por la limpieza es:",
    ok: asi([[est, "622"]], [[est, "529"]]),
    whyOk: `Se dota por la mejor estimación a la fecha (${E(est)}), y como se pagará en menos de un año la provisión es a corto plazo (529). El gasto se registra por naturaleza.`,
    wrong: [
      [
        asi([[real, "622"]], [[real, "529"]]),
        "El coste real aún no se conoce al dotar: se usa la mejor estimación.",
      ],
      [
        asi([[est, "631"]], [[est, "142"]]),
        "No es un tributo ni una provisión a largo plazo: la limpieza se hará en pocos meses.",
      ],
      [
        asi([[real, "671"]], [[real, "529"]]),
        "No es una pérdida por baja de inmovilizado y el importe no es la estimación.",
      ],
    ],
    concept: "Provisiones: reconocimiento y valoración inicial (NRV 15.ª).",
  };
});

T("t11_pago", 11, "asiento", (r) => {
  const est = R(r, 20, 60) * 1000,
    real = est - R(r, 3, 15) * 1000,
    iva = r2(real * 0.21);
  return {
    ctx: `CII tiene dotada una provisión a corto plazo de ${E(est)} por la limpieza de un río. La empresa especializada factura finalmente ${E(real)} + IVA del 21 %, que CII paga al contado.`,
    q: "El asiento del pago es:",
    ok: asi(
      [
        [est, "529"],
        [iva, "472"],
      ],
      [
        [r2(real + iva), "572"],
        [est - real, "795"],
      ],
    ),
    whyOk: `Se cancela toda la provisión (${E(est)}); se paga ${E(real)} + IVA ${E(iva)}; el sobrante (${E(est - real)}) va a 795 Exceso de provisiones.`,
    wrong: [
      [
        asi(
          [
            [real, "529"],
            [iva, "472"],
          ],
          [[r2(real + iva), "572"]],
        ),
        "Cancela solo lo pagado: la provisión que sobra queda en el balance sin motivo.",
      ],
      [
        asi(
          [
            [est, "529"],
            [r2(est * 0.21), "472"],
          ],
          [
            [r2(real + est * 0.21), "572"],
            [est - real, "795"],
          ],
        ),
        "Calcula el IVA sobre la estimación: el IVA va sobre lo facturado.",
      ],
      [
        asi(
          [
            [iva, "622"],
            [real, "529"],
          ],
          [[r2(real + iva), "572"]],
        ),
        "El IVA deducible no es gasto, y falta aplicar toda la provisión.",
      ],
    ],
    concept: "Aplicación de provisiones y excesos.",
    steps: [
      `IVA = ${E(real)} × 21 % = ${E(iva)}`,
      `Exceso = ${E(est)} − ${E(real)} = ${E(est - real)}`,
    ],
  };
});

T("t11_actualiz", 11, "calculo", (r) => {
  const P = R(r, 5, 20) * 10000,
    i = pick(r, [0.03, 0.04, 0.05, 0.06, 0.07]),
    x = r2(P * i);
  return {
    q: `Una empresa tiene dotada al cierre del ejercicio X1 una provisión de ${E(P)} (valor actual) por la posible responsabilidad de un litigio que se resolverá dentro de 2 años. El tipo de actualización es del ${pc(i)}. Durante X2 debe contabilizar:`,
    ok: `Un gasto financiero de ${E(x)} y un incremento de la provisión.`,
    whyOk: `La provisión se valora a valor actual; con el paso del tiempo aumenta por la actualización: ${E(P)} × ${pc(i)} = ${E(x)}, gasto financiero (660).`,
    wrong: [
      [
        "Un aumento de la provisión a largo plazo por la reclasificación de la provisión de corto plazo.",
        "La reclasificación va al revés (de largo a corto) y no es lo que se pregunta.",
      ],
      [
        `Un incremento en la provisión por ${E(x)} con contrapartida en resultados excepcionales.`,
        "La actualización es un gasto financiero, no excepcional.",
      ],
      [
        "Una reducción en la provisión por los posibles ajustes en las estimaciones.",
        "No hay cambio de estimación; hay actualización financiera.",
      ],
    ],
    concept: "Provisiones: actualización financiera.",
    formula: "Actualización = Provisión × tipo de descuento",
    steps: [`${E(P)} × ${pc(i)} = ${E(x)}`],
  };
});

T("t11_desmant", 11, "calculo", (r) => {
  const F = R(r, 5, 30) * 1000,
    n = pick(r, [4, 5, 8, 10]),
    i = pick(r, [0.04, 0.05, 0.06]),
    c = R(r, 50, 200) * 1000;
  const va = r2(F / Math.pow(1 + i, n));
  return {
    q: `CII instala una planta por ${E(c)}. Al cabo de ${n} años deberá desmantelarla, con un coste estimado de ${E(F)}. Tipo de descuento: ${pc(i)}. ¿Por qué importe se registra inicialmente la planta?`,
    ok: E(r2(c + va)),
    whyOk: `El valor actual de la obligación de desmantelar (${E(F)} / ${eur(1 + i)}^${n} = ${E(va)}) se suma al coste del activo, con contrapartida en la provisión 143: ${E(c)} + ${E(va)} = ${E(r2(c + va))}.`,
    wrong: [
      [E(c), "Olvida el coste de desmantelamiento, que forma parte del coste del activo."],
      [E(c + F), "Suma el importe futuro sin actualizar."],
      [E(r2(c - va)), "El desmantelamiento suma al coste, no resta."],
    ],
    concept: "Provisión por desmantelamiento (143) y coste del inmovilizado.",
    formula: "VA = F / (1 + i)^n",
    steps: [`VA = ${E(va)}`, `Coste = ${E(r2(c + va))}`],
  };
});

TH("t11_teo", 11, [
  {
    q: "Un pasivo contingente (obligación posible cuya existencia depende de hechos futuros que la empresa no controla):",
    ok: "No se registra en el balance; se informa de él en la memoria.",
    why: "Solo se reconocen provisiones por obligaciones actuales probables y estimables.",
    w: [
      ["Se registra como provisión por su importe máximo.", "No se reconoce en el balance."],
      ["Se registra como gasto del ejercicio.", "No se registra."],
      ["Se registra como menor patrimonio neto.", "No afecta a las cuentas, solo a la memoria."],
    ],
    c: "Provisiones y contingencias (NRV 15.ª).",
  },
  {
    q: "Las provisiones se valoran en la fecha de cierre por:",
    ok: "El valor actual de la mejor estimación del importe necesario para cancelar o transferir la obligación.",
    why: "Es el criterio de la NRV 15.ª; si el plazo es inferior a un año y el efecto financiero no es significativo, no hace falta descontar.",
    w: [
      [
        "El importe máximo que la empresa podría tener que pagar.",
        "Es la mejor estimación, no la peor.",
      ],
      [
        "El importe que reclama el tercero en su demanda.",
        "La reclamación no es necesariamente la mejor estimación.",
      ],
      [
        "El valor nominal sin actualizar en todos los casos.",
        "Si el efecto financiero es significativo, se actualiza.",
      ],
    ],
    c: "Valoración de las provisiones.",
  },
]);

/* ───────── Tema 12 · Financiación ajena ───────── */
T("t12_alta", 12, "asiento", (r) => {
  const k = pick(r, [2, 3, 4, 5]),
    P = R(r, 10, 60) * 1000 * k;
  return {
    ctx: `El 1 de enero, CII recibe un préstamo bancario de ${E(P)} que devolverá en ${k} cuotas anuales iguales de principal, la primera dentro de un año.`,
    q: "El asiento de la recepción del préstamo es:",
    ok: asi(
      [[P, "572"]],
      [
        [P / k, "5200"],
        [P - P / k, "170"],
      ],
    ),
    whyOk: `Lo que vence en los próximos 12 meses (${E(P / k)}) es deuda a corto plazo (5200); el resto (${E(P - P / k)}), a largo (170).`,
    wrong: [
      [asi([[P, "572"]], [[P, "170"]]), "Falta separar el corto plazo."],
      [asi([[P, "572"]], [[P, "5200"]]), "No todo vence en un año."],
      [asi([[P, "572"]], [[P, "769"]]), "Un préstamo recibido es una deuda, no un ingreso."],
    ],
    concept: "Débitos y partidas a pagar: clasificación por plazo.",
  };
});

T("t12_intereses", 12, "asiento", (r) => {
  const P = R(r, 10, 100) * 1000,
    i = pick(r, [0.04, 0.05, 0.06]),
    m = pick(r, [3, 6, 9]),
    x = r2((P * i * m) / 12);
  return {
    ctx: `CII tiene un préstamo bancario de ${E(P)} al ${pc(i)} anual; los intereses se pagan cada año el día del aniversario. Al cierre del ejercicio han pasado ${m} meses desde el último pago.`,
    q: "El asiento al cierre por los intereses devengados y no pagados es:",
    ok: asi([[x, "662"]], [[x, "527"]]),
    whyOk: `Por el devengo, se registran los intereses de los ${m} meses: ${E(P)} × ${pc(i)} × ${m}/12 = ${E(x)}, como deuda a corto plazo por intereses (527).`,
    wrong: [
      [asi([[x, "662"]], [[x, "572"]]), "Aún no se han pagado."],
      [asi([[r2(P * i), "662"]], [[r2(P * i), "527"]]), "Cuenta el año entero."],
      ["No se registra nada hasta el pago", "El devengo obliga a registrarlos al cierre."],
    ],
    concept: "Devengo de intereses de deudas.",
    formula: "Intereses = Principal × i × meses / 12",
    steps: [`${E(P)} × ${pc(i)} × ${m}/12 = ${E(x)}`],
  };
});

/* ───────── Tema 13 · Ingresos y periodificaciones ───────── */
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
T("t13_publicidad", 13, "asiento", (r) => {
  const ini = R(r, 8, 11),
    dur = pick(r, [4, 6, 8, 12]),
    tot = R(r, 6, 30) * 1000;
  const mIn = 12 - ini + 1,
    mSig = dur - mIn;
  if (mSig <= 0) return null;
  const x = r2((tot * mSig) / dur);
  if (x !== Math.round(x)) return null;
  return {
    ctx: `CII contrata y paga el 1 de ${MESES[ini - 1]} de 2021 una campaña de publicidad de ${dur} meses por ${E(tot)} + IVA, que carga entera a la cuenta 627. Al cierre de 2021 periodifica correctamente.`,
    q: "El asiento que debe realizar CII al inicio del ejercicio 2022 en relación con la campaña es:",
    ok: asi([[x, "627"]], [[x, "480"]]),
    whyOk: `Al cierre de 2021 pasó a gastos anticipados la parte de 2022: ${E(tot)} × ${mSig}/${dur} = ${E(x)}. Al empezar 2022 se devuelve a gasto.`,
    wrong: [
      [
        asi([[x, "480"]], [[x, "627"]]),
        "Es el asiento del cierre de 2021, no el del inicio de 2022.",
      ],
      [asi([[x, "627"]], [[x, "485"]]), "El 485 es para ingresos cobrados por adelantado."],
      [
        "En 2022 no hay que hacer ningún asiento con relación a la campaña pagada en 2021",
        "Hay que imputar a 2022 la parte que le corresponde.",
      ],
    ],
    concept: "Periodificaciones: gastos anticipados (480).",
    formula: "Parte del año siguiente = Total × meses del año siguiente / meses totales",
    steps: [`${E(tot)} × ${mSig}/${dur} = ${E(x)}`],
  };
});

T("t13_seguro", 13, "asiento", (r) => {
  const tot = R(r, 6, 40) * 1200,
    mes = pick<readonly [meses: number, nombre: string, dia: number]>(r, [
      [3, "octubre", 15],
      [4, "septiembre", 15],
      [6, "julio", 1],
      [3, "octubre", 1],
      [9, "abril", 1],
    ]);
  const dias = mes[2] === 15 ? mes[0] - 0.5 : mes[0];
  const a = r2((tot * dias) / 12),
    b = r2(tot - a);
  return {
    ctx: `El ${mes[2]} de ${mes[1]} de 2021, CII paga por banco la prima anual de un seguro (exento de IVA) de ${E(tot)}, que cubre desde esa fecha hasta el mismo día de 2022.`,
    q: "El asiento de 2021 que refleja todo lo relacionado con la prima del seguro es:",
    ok: asi(
      [
        [a, "625"],
        [b, "480"],
      ],
      [[tot, "572"]],
    ),
    whyOk: `A 2021 le corresponden ${eur(dias)} meses: ${E(tot)} × ${eur(dias)}/12 = ${E(a)} (gasto); el resto, ${E(b)}, es de 2022 (480).`,
    wrong: [
      [
        asi(
          [
            [b, "625"],
            [a, "480"],
          ],
          [[tot, "572"]],
        ),
        "Intercambia los importes de los dos ejercicios.",
      ],
      [asi([[tot, "625"]], [[tot, "480"]]), "No refleja el pago."],
      [asi([[tot, "480"]], [[tot, "572"]]), "Una parte ya es gasto de 2021."],
    ],
    concept: "Periodificación de gastos.",
    steps: [`${E(tot)} × ${eur(dias)}/12 = ${E(a)}`, `${E(tot)} − ${E(a)} = ${E(b)}`],
  };
});

T("t13_reparto", 13, "calculo", (r) => {
  const p = R(r, 5, 20) * 1000,
    s = R(r, 3, 12) * 100,
    sum = p + s,
    cb = r2((p * p) / sum);
  return {
    q: `Una empresa vende una caldera por ${E(p)} (sin IVA) con un año de mantenimiento incluido. Por separado, la caldera se vende por ${E(p)} y el mantenimiento anual por ${E(s)}. ¿Qué importe del precio corresponde a la caldera?`,
    ok: E(cb),
    whyOk: `El precio se reparte según los precios individuales: ${E(p)} × ${E(p)} / ${E(sum)} = ${E(cb)}; el resto (${E(r2(p - cb))}) es del mantenimiento y se reconoce a medida que se presta.`,
    wrong: [
      [E(p), "No reparte el descuento implícito entre los dos componentes."],
      [E(p - s), "Resta el precio entero del mantenimiento: hay que repartir en proporción."],
      [E(r2((p * s) / sum)), "Es la parte del mantenimiento."],
    ],
    concept: "Ingresos: asignación del precio a las obligaciones (NRV 14.ª).",
    formula: "Asignación = Precio × precio individual / suma de precios individuales",
    steps: [`${E(p)} × ${E(p)} / ${E(sum)} = ${E(cb)}`],
  };
});

TH("t13_teo", 13, [
  {
    q: "Según la NRV 14.ª, la empresa reconoce el ingreso por una venta cuando:",
    ok: "Transfiere al cliente el control del bien comprometido.",
    why: "El control es la capacidad de decidir sobre el uso del activo y obtener sus beneficios.",
    w: [
      ["Cobra el importe de la venta.", "El cobro no determina el reconocimiento (devengo)."],
      [
        "Firma el pedido con el cliente.",
        "El contrato es el primer paso, no el momento del ingreso.",
      ],
      ["Emite la factura.", "La factura no determina por sí sola la transferencia del control."],
    ],
    c: "Reconocimiento de ingresos.",
  },
  {
    q: "Un anticipo recibido de un cliente antes de entregar la mercancía se registra en:",
    ok: "438 Anticipos de clientes (pasivo), con su IVA repercutido.",
    why: "Es una obligación de entregar el bien; el IVA se devenga con el cobro anticipado.",
    w: [
      ["700 Ventas de mercaderías.", "Aún no se ha entregado el bien."],
      ["485 Ingresos anticipados, sin IVA.", "El anticipo de clientes va a 438 y lleva IVA."],
      ["430 Clientes.", "No es un derecho de cobro: ya se ha cobrado."],
    ],
    c: "Anticipos de clientes.",
  },
]);

/* ───────── Tema 14 · Impuesto sobre sociedades ───────── */
function isData(r: Rng) {
  const RC = R(r, 8, 30) * 100000,
    M = R(r, 1, 6) * 50000,
    P = R(r, 1, 8) * 100000,
    B = R(r, 1, 8) * 10000,
    t = 0.25,
    D = R(r, 1, 6) * 5000;
  const BI = RC + M - P - B,
    CL = r2(BI * t - D),
    Rt = r2(CL + pick(r, [-1, 1]) * R(r, 1, 30) * 500);
  const gasto = r2((RC + M) * t - D);
  return { RC, M, P, B, t, D, BI, CL, Rt, gasto, CI: r2(BI * t), res: r2(RC - gasto) };
}
type IsData = ReturnType<typeof isData>;
const isCtx = (d: IsData) =>
  `La empresa CII debe contabilizar el impuesto sobre beneficios del ejercicio 2021: resultado contable antes de impuestos ${E(d.RC)}; multas contabilizadas ${E(d.M)} (no deducibles nunca: DP); una provisión de ${E(d.P)} dotada en 2020, no deducible entonces y deducible en 2021 (DT); base imponible negativa de 2020 a compensar ${E(d.B)} (DT); tipo impositivo 25 %; deducciones ${E(d.D)}; retenciones y pagos a cuenta ${E(d.Rt)}.`;
const isSteps = (d: IsData) => [
  `Base imponible = ${E(d.RC)} + ${E(d.M)} − ${E(d.P)} − ${E(d.B)} = ${E(d.BI)}`,
  `Cuota íntegra = ${E(d.BI)} × 25 % = ${E(d.CI)}`,
  `Cuota líquida = ${E(d.CI)} − ${E(d.D)} = ${E(d.CL)}`,
  `Gasto total = (${E(d.RC)} + ${E(d.M)}) × 25 % − ${E(d.D)} = ${E(d.gasto)}`,
];

T("t14_resultado", 14, "calculo", (r) => {
  const d = isData(r);
  return {
    ctx: isCtx(d),
    q: "El resultado del ejercicio (cuenta 129) que debe aparecer en el balance es:",
    ok: E(d.res),
    whyOk: `Gasto total por impuesto = (RCAI + diferencias permanentes) × 25 % − deducciones = ${E(d.gasto)}. Resultado = ${E(d.RC)} − ${E(d.gasto)} = ${E(d.res)}.`,
    wrong: [
      [E(d.RC), "No resta el gasto por impuesto."],
      [E(r2(d.RC - d.CL)), "Resta solo el impuesto corriente; también hay impuesto diferido."],
      [E(r2(d.RC + d.gasto)), "Suma el gasto en lugar de restarlo."],
      [E(r2(d.RC * 0.75)), "Ignora diferencias permanentes y deducciones."],
    ],
    concept: "Gasto por impuesto sobre beneficios (NRV 13.ª).",
    formula: "Gasto = (RCAI ± diferencias permanentes) × tipo − deducciones",
    steps: [...isSteps(d), `Resultado = ${E(d.res)}`],
  };
});

T("t14_corriente", 14, "asiento", (r) => {
  const d = isData(r),
    dif = r2(d.CL - d.Rt);
  const ok =
    dif > 0
      ? asi(
          [[d.CL, "6300"]],
          [
            [d.Rt, "473"],
            [dif, "4752"],
          ],
        )
      : asi(
          [
            [d.CL, "6300"],
            [-dif, "4709"],
          ],
          [[d.Rt, "473"]],
        );
  const g = r2(d.gasto - d.Rt);
  return {
    ctx: isCtx(d),
    q: "El asiento relativo al impuesto sobre beneficios corriente (subcuenta 6300) es:",
    ok,
    whyOk: `El impuesto corriente es la cuota líquida (${E(d.CL)}); se cancelan los pagos a cuenta (${E(d.Rt)}) y la diferencia ${dif > 0 ? "se debe a Hacienda (4752)" : "la devuelve Hacienda (4709)"}: ${E(Math.abs(dif))}.`,
    wrong: [
      [
        g > 0
          ? asi(
              [[d.gasto, "6300"]],
              [
                [d.Rt, "473"],
                [g, "4752"],
              ],
            )
          : asi(
              [
                [d.gasto, "6300"],
                [-g, "4709"],
              ],
              [[d.Rt, "473"]],
            ),
        "Carga al 6300 el gasto total, que incluye el impuesto diferido.",
      ],
      [
        r2(d.CI - d.Rt) > 0
          ? asi(
              [[d.CI, "6300"]],
              [
                [d.Rt, "473"],
                [r2(d.CI - d.Rt), "4752"],
              ],
            )
          : null,
        "Usa la cuota íntegra sin restar las deducciones.",
      ],
      [
        dif > 0 ? asi([[d.CL, "6300"]], [[d.CL, "4752"]]) : asi([[d.CL, "6300"]], [[d.CL, "473"]]),
        "No cancela correctamente los pagos a cuenta (473).",
      ],
      [
        dif > 0
          ? asi(
              [
                [r2(d.CL - dif - dif), "6300"],
                [dif, "4709"],
              ],
              [[r2(d.Rt - dif), "473"]],
            )
          : asi(
              [
                [d.CL, "6300"],
                [-dif, "4752"],
              ],
              [[r2(d.Rt - 2 * dif), "473"]],
            ),
        "Confunde la cuota a pagar (4752) con la cuota a devolver (4709).",
      ],
    ],
    concept: "Impuesto corriente: cuota líquida y cuota diferencial.",
    formula:
      "Cuota líquida = (BI × tipo) − deducciones;  Cuota diferencial = Cuota líquida − pagos a cuenta",
    steps: [...isSteps(d), `Diferencial = ${E(d.CL)} − ${E(d.Rt)} = ${eur(dif)} €`],
  };
});

T("t14_diferido", 14, "asiento", (r) => {
  const d = isData(r),
    x = r2(d.P * 0.25);
  return {
    ctx: isCtx(d),
    q: "El asiento para reflejar el impuesto sobre beneficios diferido relativo a la provisión es:",
    ok: asi([[x, "6301"]], [[x, "4740"]]),
    whyOk: `En 2020 la provisión no fue deducible y nació un activo por diferencia temporaria deducible (4740) de ${E(d.P)} × 25 % = ${E(x)}. En 2021 revierte: sale el activo (haber) contra impuesto diferido (6301).`,
    wrong: [
      [
        asi([[x, "4740"]], [[x, "6301"]]),
        "Es el asiento de 2020, cuando nació el activo; ahora revierte.",
      ],
      [asi([[x, "479"]], [[x, "6301"]]), "No es un pasivo por diferencia imponible."],
      [
        asi([[x, "6301"]], [[x, "479"]]),
        "Crea un pasivo: lo que ocurre es que desaparece un activo.",
      ],
    ],
    concept: "Impuesto diferido: reversión de diferencias temporarias deducibles.",
    formula: "Impuesto diferido = Diferencia temporaria × tipo",
    steps: [`${E(d.P)} × 25 % = ${E(x)}`],
  };
});

T("t14_bin", 14, "asiento", (r) => {
  const d = isData(r),
    x = r2(d.B * 0.25);
  return {
    ctx: isCtx(d),
    q: "El asiento para reflejar el impuesto diferido relativo a la compensación de la base imponible negativa del ejercicio anterior es:",
    ok: asi([[x, "6301"]], [[x, "4745"]]),
    whyOk: `La BIN generó en 2020 un crédito fiscal (4745) de ${E(d.B)} × 25 % = ${E(x)}. Al compensarla en 2021 se aplica: 6301 a 4745.`,
    wrong: [
      [asi([[x, "4745"]], [[x, "6301"]]), "Es el asiento del año de la pérdida."],
      [asi([[x, "6301"]], [[x, "479"]]), "No es un pasivo por diferencia imponible."],
      [asi([[x, "479"]], [[x, "6301"]]), "Cuentas equivocadas."],
    ],
    concept: "Créditos por pérdidas a compensar (4745).",
    steps: [`${E(d.B)} × 25 % = ${E(x)}`],
  };
});

T("t14_imponible", 14, "asiento", (r) => {
  const c = R(r, 4, 20) * 10000,
    n = pick(r, [4, 5, 8, 10]),
    a = c / n,
    dif = c - a,
    x = r2(dif * 0.25);
  if (a !== Math.round(a)) return null;
  return {
    ctx: `CII compra el 1 de enero una máquina de ${E(c)} que contablemente amortiza en ${n} años (${E(a)} al año). Fiscalmente aplica libertad de amortización y deduce los ${E(c)} en el primer año. Tipo: 25 %.`,
    q: "El asiento del impuesto diferido del primer año es:",
    ok: asi([[x, "6301"]], [[x, "479"]]),
    whyOk: `Fiscalmente se deduce ${E(dif)} más que contablemente: hoy se paga menos y se pagará más en el futuro. Nace un pasivo por diferencia temporaria imponible: ${E(dif)} × 25 % = ${E(x)}.`,
    wrong: [
      [asi([[x, "4740"]], [[x, "6301"]]), "Es un activo; aquí se paga menos hoy: es un pasivo."],
      [asi([[x, "479"]], [[x, "6301"]]), "Es el asiento de la reversión de los años siguientes."],
      [
        asi([[r2(c * 0.25), "6301"]], [[r2(c * 0.25), "479"]]),
        "La diferencia es entre amortización fiscal y contable, no todo el coste.",
      ],
    ],
    concept: "Diferencias temporarias imponibles (479).",
    steps: [`Diferencia = ${E(c)} − ${E(a)} = ${E(dif)}`, `× 25 % = ${E(x)}`],
  };
});

TH("t14_teo", 14, [
  {
    q: "Una multa contabilizada como gasto que no es deducible fiscalmente es:",
    ok: "Una diferencia permanente: aumenta la base imponible y no genera impuesto diferido.",
    why: "Nunca será deducible: no revierte.",
    w: [
      ["Una diferencia temporaria deducible que genera un activo (4740).", "No revertirá nunca."],
      ["Una diferencia temporaria imponible que genera un pasivo (479).", "No es temporaria."],
      ["Una deducción en la cuota.", "Las deducciones son otra cosa."],
    ],
    c: "Diferencias permanentes y temporarias.",
  },
]);

/* ───────── Tema 15 · IVA ───────── */
T("t15_liq_pagar", 15, "asiento", (r) => {
  const prev = R(r, 5, 30) * 1000,
    rep = R(r, 30, 80) * 1000,
    sop = rep - R(r, 2, 15) * 1000,
    d = rep - sop;
  const comp = Math.min(d, prev),
    pag = d - comp;
  const H: RawLine[] = [
    [sop, "472"],
    [comp, "4700"],
  ];
  if (pag > 0) H.push([pag, "4750"]);
  return {
    ctx: `CII presenta en el tercer trimestre un IVA repercutido de ${E(rep)} y un IVA soportado deducible de ${E(sop)}. De trimestres anteriores tiene un IVA a compensar de ${E(prev)}, correctamente contabilizado en 4700. Si es posible, compensa.`,
    q: "El asiento de la liquidación del IVA del tercer trimestre es:",
    ok: asi([[rep, "477"]], H),
    whyOk: `Repercutido − soportado = ${E(d)} a ingresar; se compensa con el saldo de 4700 (${E(comp)})${pag > 0 ? " y el resto, " + E(pag) + ", se debe a Hacienda (4750)" : ""}.`,
    wrong: [
      [
        asi(
          [[rep, "477"]],
          [
            [sop, "472"],
            [d, "4750"],
          ],
        ),
        "No compensa el IVA pendiente de trimestres anteriores.",
      ],
      [asi([[d, "4700"]], [[d, "636"]]), "El 636 no tiene relación con la liquidación del IVA."],
      [
        asi(
          [
            [rep, "477"],
            [d, "636"],
          ],
          [
            [sop, "472"],
            [r2(2 * d), "4750"],
          ],
        ),
        "Cuentas equivocadas.",
      ],
    ],
    concept: "Liquidación del IVA y compensación (4700).",
    steps: [`${E(rep)} − ${E(sop)} = ${E(d)}`, `Compensa ${E(comp)}`],
  };
});

T("t15_liq_comp", 15, "asiento", (r) => {
  const rep = R(r, 20, 60) * 1000,
    sop = rep + R(r, 5, 25) * 1000,
    d = sop - rep;
  return {
    ctx: `En el cuarto trimestre, CII tiene un IVA repercutido de ${E(rep)} y un IVA soportado deducible de ${E(sop)}.`,
    q: "El asiento de la liquidación del IVA del cuarto trimestre es:",
    ok: asi(
      [
        [rep, "477"],
        [d, "4700"],
      ],
      [[sop, "472"]],
    ),
    whyOk: `El soportado supera al repercutido en ${E(d)}: es un crédito contra Hacienda (4700), a compensar o a devolver.`,
    wrong: [
      [
        asi(
          [
            [rep, "477"],
            [d, "636"],
          ],
          [[sop, "472"]],
        ),
        "El 636 Devolución de impuestos no se usa en la liquidación del IVA.",
      ],
      [
        asi(
          [[sop, "472"]],
          [
            [rep, "477"],
            [d, "4700"],
          ],
        ),
        "Lados invertidos: se cancelan el repercutido (debe) y el soportado (haber).",
      ],
      [
        asi(
          [
            [rep, "477"],
            [d, "4750"],
          ],
          [[sop, "472"]],
        ),
        "El 4750 es una deuda con Hacienda; aquí Hacienda le debe a la empresa.",
      ],
      [
        asi(
          [
            [rep, "477"],
            [d, "4700"],
          ],
          [
            [r2(sop - d / 2), "472"],
            [r2(d / 2), "639"],
          ],
        ),
        "No procede ningún ajuste en la imposición indirecta (639).",
      ],
    ],
    concept: "Liquidación del IVA a compensar.",
  };
});

T("t15_intracom", 15, "asiento", (r) => {
  const b = R(r, 5, 50) * 1000,
    iva = r2(b * 0.21),
    pais = pick(r, ["Alemania", "Francia", "Italia", "Portugal"]);
  return {
    ctx: `CII compra mercaderías a un proveedor de ${pais} por ${E(b)}, pendientes de pago. La factura llega sin IVA. Tipo general: 21 %.`,
    q: "El asiento de la compra es:",
    ok: asi(
      [
        [b, "600"],
        [iva, "472"],
      ],
      [
        [b, "400"],
        [iva, "477"],
      ],
    ),
    whyOk:
      "En las adquisiciones intracomunitarias el comprador se autorrepercute el IVA: soportado (472) y repercutido (477) por el mismo importe; la deuda con el proveedor es sin IVA.",
    wrong: [
      [
        asi(
          [
            [b, "600"],
            [iva, "472"],
          ],
          [[r2(b + iva), "400"]],
        ),
        "El proveedor no factura IVA: la deuda es sin IVA.",
      ],
      [asi([[b, "600"]], [[b, "400"]]), "Falta la autorrepercusión del IVA."],
      [
        asi(
          [
            [b, "600"],
            [iva, "472"],
          ],
          [
            [b, "400"],
            [iva, "572"],
          ],
        ),
        "El IVA no se paga en aduana: eso es una importación de fuera de la UE.",
      ],
    ],
    concept: "IVA en adquisiciones intracomunitarias.",
  };
});

TH("t15_teo", 15, [
  {
    q: "El IVA soportado no deducible relativo a la adquisición de bienes y servicios se contabiliza en la cuenta:",
    ok: 'No se contabiliza en ninguna cuenta del subgrupo 47 "Administraciones Públicas".',
    why: "Es mayor coste del bien o servicio adquirido.",
    w: [
      ["HP, IVA soportado (472).", "Solo el deducible va a 472."],
      ["HP, deudora por IVA (4700).", "El 4700 recoge saldos a compensar o devolver."],
      ["HP, IVA soportado no deducible (478).", "No existe esa cuenta: es mayor coste."],
    ],
    c: "IVA no deducible.",
  },
  {
    q: "En una exportación de mercaderías a un país fuera de la UE:",
    ok: "La operación está exenta de IVA y la factura se emite sin IVA.",
    why: "El impuesto se grava en el país de destino.",
    w: [
      ["Se repercute el IVA al 21 %.", "Las exportaciones están exentas."],
      [
        "Se autorrepercute el IVA como en las compras intracomunitarias.",
        "La autorrepercusión es para adquisiciones intracomunitarias.",
      ],
      [
        "Se paga el IVA en la aduana de salida.",
        "En la aduana se paga el IVA de las importaciones.",
      ],
    ],
    c: "IVA en operaciones internacionales.",
  },
  {
    q: "En una importación de mercaderías de un país fuera de la UE, el IVA:",
    ok: "Se paga en la aduana al despachar la mercancía y se registra como IVA soportado.",
    why: "La factura del proveedor viene sin IVA; el IVA se liquida en la aduana.",
    w: [
      ["Lo factura el proveedor extranjero.", "El proveedor extranjero no repercute IVA español."],
      ["Se autorrepercute en la liquidación.", "Eso es para adquisiciones intracomunitarias."],
      ["No existe porque la operación está exenta.", "Las importaciones tributan."],
    ],
    c: "IVA en importaciones.",
  },
]);

/* ───────── Tema 16 · Moneda extranjera ───────── */
T("t16_ajuste", 16, "asiento", (r) => {
  const usd = R(r, 10, 80) * 1000,
    r0 = R(r, 80, 95) / 100,
    e0 = r2(usd * r0),
    q = R(r, 100, 120) / 100;
  const e1 = r2(usd / q),
    d = r2(e1 - e0);
  if (Math.abs(d) < 1) return null;
  const up = d > 0,
    a = Math.abs(d);
  return {
    ctx: `CII compró mercaderías a un proveedor de EE. UU. por ${usd.toLocaleString("es-ES")} USD, registradas en la cuenta 4004 por ${E(e0)}. El pago se hará el año próximo. Tipo de cambio al cierre: 1 EUR = ${eur(q)} USD.`,
    q: "El asiento al cierre del ajuste de la subcuenta 4004 es:",
    ok: up ? asi([[a, "668"]], [[a, "4004"]]) : asi([[a, "4004"]], [[a, "768"]]),
    whyOk: `La deuda es una partida monetaria: se valora al tipo de cierre. ${usd} / ${eur(q)} = ${E(e1)}, frente a ${E(e0)} registrados: ${up ? "la deuda aumenta → diferencia negativa (668)" : "la deuda disminuye → diferencia positiva (768)"} de ${E(a)}.`,
    wrong: [
      [
        up ? asi([[a, "4004"]], [[a, "768"]]) : asi([[a, "668"]], [[a, "4004"]]),
        "Signo cambiado: en un pasivo, si sube su valor en euros es una pérdida.",
      ],
      [
        up
          ? asi([[r2(usd * q - e0), "668"]], [[r2(usd * q - e0), "4004"]])
          : asi([[r2(Math.abs(usd * q - e0)), "4004"]], [[r2(Math.abs(usd * q - e0)), "768"]]),
        "Multiplica por el tipo cuando viene expresado como euros por dólar: hay que dividir.",
      ],
      [
        "No se ajusta: las deudas se mantienen al tipo de la fecha de la operación",
        "Eso vale para partidas no monetarias; la deuda es monetaria.",
      ],
    ],
    concept: "Partidas monetarias en moneda extranjera (NRV 11.ª).",
    formula: 'Si el tipo es "1 € = x USD": euros = USD / x',
    steps: [`${usd} / ${eur(q)} = ${E(e1)}`, `Diferencia = ${E(e1)} − ${E(e0)} = ${eur(d)} €`],
  };
});

T("t16_pago", 16, "asiento", (r) => {
  const usd = R(r, 10, 80) * 1000,
    q = R(r, 100, 120) / 100,
    e1 = r2(usd / q),
    p = R(r, 85, 99) / 100,
    e2 = r2(usd * p),
    d = r2(e1 - e2);
  if (Math.abs(d) < 1) return null;
  const gain = d > 0;
  return {
    ctx: `La deuda con un proveedor de EE. UU. de ${usd.toLocaleString("es-ES")} USD está registrada en 4004, tras el ajuste del último cierre, por ${E(e1)}. Hoy se paga desde una cuenta en euros, con un tipo de 1 USD = ${eur(p)} EUR.`,
    q: "El asiento del pago es:",
    ok: gain
      ? asi(
          [[e1, "4004"]],
          [
            [e2, "572"],
            [d, "768"],
          ],
        )
      : asi(
          [
            [e1, "4004"],
            [-d, "668"],
          ],
          [[e2, "572"]],
        ),
    whyOk: `Se pagan ${usd} × ${eur(p)} = ${E(e2)}; la deuda estaba en ${E(e1)}: ${gain ? "se paga menos, diferencia positiva (768)" : "se paga más, diferencia negativa (668)"} de ${E(Math.abs(d))}.`,
    wrong: [
      [
        asi([[e1, "4004"]], [[e1, "572"]]),
        "Paga el importe contable, pero se pagan los dólares al tipo del día.",
      ],
      [
        gain
          ? asi(
              [
                [e2, "4004"],
                [d, "668"],
              ],
              [[e1, "572"]],
            )
          : asi(
              [[e2, "4004"]],
              [
                [e1, "572"],
                [-d, "768"],
              ],
            ),
        "Intercambia el valor de la deuda y el importe pagado.",
      ],
      [
        gain
          ? asi(
              [
                [e1, "4004"],
                [d, "668"],
              ],
              [[r2(e2 + 2 * d), "572"]],
            )
          : asi(
              [[e1, "4004"]],
              [
                [r2(e2 + 2 * d), "572"],
                [-d, "768"],
              ],
            ),
        "Lado equivocado de la diferencia de cambio.",
      ],
    ],
    concept: "Liquidación de partidas monetarias en moneda extranjera.",
    steps: [
      `Pago = ${usd} × ${eur(p)} = ${E(e2)}`,
      `Diferencia = ${E(e1)} − ${E(e2)} = ${eur(d)} €`,
    ],
  };
});

T("t16_cliente", 16, "asiento", (r) => {
  const usd = R(r, 10, 100) * 1000,
    r0 = R(r, 65, 90) / 100,
    r1 = r2(r0 + (pick(r, [1, -1]) * R(r, 1, 8)) / 100),
    d = r2(usd * (r1 - r0)),
    a = Math.abs(d);
  return {
    ctx: `CII vendió mercaderías a un cliente de EE. UU. por ${usd.toLocaleString("es-ES")} USD a 1 USD = ${eur(r0)} EUR; el cobro será el año próximo. Al cierre, 1 USD = ${eur(r1)} EUR.`,
    q: "El asiento de ajuste al cierre es:",
    ok: d > 0 ? asi([[a, "4304"]], [[a, "768"]]) : asi([[a, "668"]], [[a, "4304"]]),
    whyOk: `El crédito (partida monetaria) se valora al tipo de cierre: ${usd} × (${eur(r1)} − ${eur(r0)}) = ${eur(d)} €. En un activo, si sube su valor en euros es una ganancia.`,
    wrong: [
      [
        d > 0 ? asi([[a, "668"]], [[a, "4304"]]) : asi([[a, "4304"]], [[a, "768"]]),
        "Signo cambiado.",
      ],
      [
        d > 0 ? asi([[a, "4304"]], [[a, "700"]]) : asi([[a, "700"]], [[a, "4304"]]),
        "La diferencia de cambio no modifica las ventas.",
      ],
      [
        "No se ajusta: los créditos se mantienen al tipo de la fecha de la venta",
        "Los créditos son partidas monetarias: se ajustan al cierre.",
      ],
    ],
    concept: "Partidas monetarias: clientes en moneda extranjera.",
    steps: [`${usd} × ${eur(r1 - r0)} = ${eur(d)} €`],
  };
});

TH("t16_teo", 16, [
  {
    q: "Una empresa compra una máquina por coronas checas; vida útil 12 años, amortización lineal. Al cierre el tipo de cambio ha variado. ¿Qué debe hacer con relación a la amortización?",
    ok: "Nada: la amortización no se ve afectada por las variaciones del tipo de cambio.",
    why: "El inmovilizado es una partida no monetaria a coste histórico: se mantiene al tipo de la fecha de compra.",
    w: [
      [
        "Modificar la amortización de forma retroactiva porque cambia el valor del inmovilizado al cierre.",
        "Las partidas no monetarias no se reexpresan al tipo de cierre.",
      ],
      [
        "Modificar la amortización de forma prospectiva, porque es un cambio en las estimaciones.",
        "El tipo de cambio no es una estimación de la amortización.",
      ],
      [
        "Reflejar la variación de la amortización junto con la cuenta de deterioro.",
        "Solo habría deterioro si el importe recuperable fuera inferior al valor contable.",
      ],
    ],
    c: "Partidas no monetarias a coste histórico.",
  },
  {
    q: "¿Cuál de estas partidas es monetaria a efectos de la NRV 11.ª?",
    ok: "Un préstamo recibido en dólares.",
    why: "Se pagará con una cantidad determinada de unidades monetarias.",
    w: [
      ["Unas existencias compradas en dólares.", "Las existencias son no monetarias."],
      [
        "Un anticipo pagado a un proveedor extranjero para recibir mercancía.",
        "Se cancelará con la entrega de un bien: no monetario.",
      ],
      ["Una maquinaria pagada en francos suizos.", "El inmovilizado es no monetario."],
      [
        "Acciones de una sociedad estadounidense.",
        "Los instrumentos de patrimonio son no monetarios.",
      ],
    ],
    c: "Partidas monetarias y no monetarias.",
  },
  {
    q: "Las diferencias de cambio de las partidas no monetarias valoradas a valor razonable:",
    ok: "Se imputan donde se imputen los cambios de valor razonable (PyG o patrimonio neto).",
    why: "Siguen el tratamiento de la variación del valor razonable.",
    w: [
      ["Se imputan siempre a PyG.", "Solo si los cambios de valor van a PyG."],
      ["No se registran nunca.", "Sí se registran."],
      ["Se registran siempre en el patrimonio neto.", "Solo si los cambios de valor van al PN."],
    ],
    c: "Partidas no monetarias a valor razonable.",
  },
]);
