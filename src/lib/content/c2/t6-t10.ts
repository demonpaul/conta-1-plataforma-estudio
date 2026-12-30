/** Banc de preguntes de Comptabilitat II · temes 6 a 10. Contingut en castellà. */
import { asi, E, eur, pc, pick, R, r2, createCollector, lines, type RawLine } from "./helpers";

const { T, TH, templates } = createCollector();
export { templates };

/* ───────── Tema 6 · Inversiones financieras ───────── */
const EMP = ["INDITEX", "REPSOL", "IBERDROLA", "TELEFÓNICA", "FERROVIAL", "MAPFRE"];

T("t6_compra", 6, "asiento", (r) => {
  const e = pick(r, EMP),
    n = R(r, 20, 120) * 100,
    p = R(r, 1000, 4000) / 100,
    g = R(r, 10, 80) * 10,
    imp = r2(n * p);
  return {
    ctx: `La sociedad CII compra ${n.toLocaleString("es-ES")} acciones de ${e}, que cotizan en bolsa, a ${eur(p)} €/acción, con unos gastos de la operación de ${E(g)}. El objetivo de la empresa es negociar con dichas acciones en el corto plazo, por lo que se clasifican como activos financieros a valor razonable con cambios en la cuenta de pérdidas y ganancias.`,
    q: "El asiento de la compra de las acciones es:",
    ok: asi(
      [
        [imp, "540"],
        [g, "669"],
      ],
      [[r2(imp + g), "572"]],
    ),
    whyOk: `En esta cartera los costes de transacción son gasto del ejercicio (669); las acciones se registran por su precio: ${n} × ${eur(p)} = ${E(imp)}.`,
    wrong: [
      [
        asi([[r2(imp + g), "540"]], [[r2(imp + g), "572"]]),
        "Suma los gastos al valor de las acciones; eso solo se hace en las carteras de coste, coste amortizado y valor razonable con cambios en el PN.",
      ],
      [
        asi([[r2(imp + g), "250"]], [[r2(imp + g), "572"]]),
        "Cuenta de largo plazo y gastos incluidos: no corresponde a acciones para negociar.",
      ],
      [
        asi([[imp, "540"]], [[imp, "572"]]),
        "Olvida los gastos de la operación, que también se pagan.",
      ],
    ],
    concept: "Activos financieros a valor razonable con cambios en PyG: valoración inicial.",
    steps: [`${n} × ${eur(p)} = ${E(imp)}`, `Gastos → 669: ${E(g)}`],
  };
});

T("t6_dividendo", 6, "asiento", (r) => {
  const e = pick(r, EMP),
    n = R(r, 20, 120) * 100,
    d = R(r, 10, 60) / 100,
    imp = r2(n * d),
    g = R(r, 30, 80) * 10;
  return {
    ctx: `CII compró en febrero ${n.toLocaleString("es-ES")} acciones de ${e} para negociar (gastos de compra: ${E(g)}). En diciembre, ${e} acuerda y anuncia el reparto de un dividendo de ${eur(d)} €/acción, que se cobrará el año siguiente (retención del 19 %).`,
    q: "El asiento que realiza CII por el anuncio del reparto del dividendo es:",
    ok: asi([[imp, "545"]], [[imp, "760"]]),
    whyOk: `El dividendo se ha generado después de la compra: es un ingreso (760) por el importe bruto, ${n} × ${eur(d)} = ${E(imp)}, y un derecho de cobro (545). La retención se registrará al cobrar.`,
    wrong: [
      [
        asi([[imp, "545"]], [[imp, "540"]]),
        "Solo reduce el valor de la inversión el dividendo acordado antes de la compra.",
      ],
      [
        asi(
          [
            [r2(imp - g), "545"],
            [g, "669"],
          ],
          [[imp, "760"]],
        ),
        "Mezcla los gastos de compra, que ya se registraron al comprar.",
      ],
      [
        asi(
          [
            [r2(imp * 0.81), "572"],
            [r2(imp * 0.19), "473"],
          ],
          [[imp, "760"]],
        ),
        "Es el asiento del cobro; al anunciarse aún no se ha cobrado.",
      ],
    ],
    concept: "Dividendos de activos financieros (NRV 9.ª, 2.8).",
    steps: [`${n} × ${eur(d)} = ${E(imp)}`],
  };
});

T("t6_ajuste", 6, "asiento", (r) => {
  const e = pick(r, EMP),
    n = R(r, 20, 120) * 100,
    p0 = R(r, 1500, 3500) / 100,
    d = (R(r, 20, 250) / 100) * pick(r, [1, -1]);
  const p1 = r2(p0 + d),
    dif = r2(n * (p1 - p0)),
    g = R(r, 30, 80) * 10;
  if (p1 <= 1) return null;
  const up = dif > 0,
    a = Math.abs(dif);
  return {
    ctx: `CII compró ${n.toLocaleString("es-ES")} acciones de ${e} a ${eur(p0)} €/acción (gastos de ${E(g)}) para negociar con ellas en el corto plazo. Al cierre del ejercicio cotizan a ${eur(p1)} €/acción.`,
    q: "El asiento al cierre del ejercicio por el ajuste de las acciones es:",
    ok: up ? asi([[a, "540"]], [[a, "763"]]) : asi([[a, "663"]], [[a, "540"]]),
    whyOk: `Se valoran a valor razonable y la diferencia va a resultados: (${eur(p1)} − ${eur(p0)}) × ${n} = ${eur(dif)} € (${up ? "beneficio, 763" : "pérdida, 663"}).`,
    wrong: [
      [
        up ? asi([[a, "663"]], [[a, "540"]]) : asi([[a, "540"]], [[a, "763"]]),
        "Tiene el signo cambiado.",
      ],
      [
        up
          ? asi([[r2(a - g), "540"]], [[r2(a - g), "763"]])
          : asi([[r2(a + g), "663"]], [[r2(a + g), "540"]]),
        "Mezcla los gastos de compra, que fueron a 669 y no forman parte del valor de las acciones.",
      ],
      [
        up ? asi([[a, "540"]], [[a, "900"]]) : asi([[a, "800"]], [[a, "540"]]),
        "Llevar los cambios al patrimonio neto es propio de la cartera de valor razonable con cambios en el PN.",
      ],
      [
        "El PGC no permite imputar beneficios en la cuenta de PyG por la revalorización de acciones hasta su enajenación",
        "En esta cartera los cambios de valor sí van a PyG.",
      ],
    ],
    concept: "Valor razonable con cambios en PyG: valoración posterior.",
    formula: "Ajuste = (cotización al cierre − valor contable por acción) × n.º de acciones",
    steps: [`(${eur(p1)} − ${eur(p0)}) × ${n} = ${eur(dif)} €`],
  };
});

T("t6_venta", 6, "calculo", (r) => {
  const n = R(r, 5, 50) * 100,
    pc0 = R(r, 1500, 3000) / 100,
    pv = r2(pc0 + R(r, -300, 400) / 100),
    gv = R(r, 5, 20) * 10;
  const vc = r2(n * pc0),
    neto = r2(n * pv - gv),
    res = r2(neto - vc);
  if (res === 0) return null;
  const t = (x: number) => (x >= 0 ? "Beneficio de " : "Pérdida de ") + E(Math.abs(x));
  return {
    ctx: `CII tiene ${n} acciones clasificadas a valor razonable con cambios en PyG, valoradas al último cierre a ${eur(pc0)} €/acción. Las vende a ${eur(pv)} €/acción con unos gastos de ${E(gv)}.`,
    q: "El resultado de la venta es:",
    ok: t(res),
    whyOk: `Precio neto = ${n} × ${eur(pv)} − ${E(gv)} = ${E(neto)}; valor contable = ${E(vc)}; resultado = ${eur(res)} €.`,
    wrong: [
      [t(r2(n * pv - vc)), "No resta los gastos de la venta."],
      [t(r2(n * pv + gv - vc)), "Suma los gastos en lugar de restarlos."],
      [t(-res), "Signo cambiado."],
      [
        "No hay resultado: la diferencia va al patrimonio neto",
        "En esta cartera el resultado de la venta va a PyG.",
      ],
    ],
    concept: "Baja de activos financieros: resultado.",
    formula: "Resultado = (precio de venta − gastos) − valor en libros",
    steps: [`Neto = ${E(neto)}`, `VC = ${E(vc)}`, `Resultado = ${eur(res)} €`],
  };
});

T("t6_cobro_div", 6, "asiento", (r) => {
  const imp = R(r, 10, 90) * 100,
    ret = r2(imp * 0.19);
  return {
    ctx: `CII tenía registrado un dividendo a cobrar de ${E(imp)}. Hoy lo cobra, con una retención del 19 %.`,
    q: "El asiento del cobro es:",
    ok: asi(
      [
        [r2(imp - ret), "572"],
        [ret, "473"],
      ],
      [[imp, "545"]],
    ),
    whyOk: `Se cobra el neto (${E(r2(imp - ret))}); la retención (${E(ret)}) es un pago a cuenta del impuesto de sociedades de CII (473).`,
    wrong: [
      [
        asi(
          [
            [r2(imp - ret), "572"],
            [ret, "4751"],
          ],
          [[imp, "545"]],
        ),
        "El 4751 lo usa quien practica la retención (quien paga el dividendo), no quien la soporta.",
      ],
      [asi([[imp, "572"]], [[imp, "545"]]), "No refleja la retención."],
      [
        asi(
          [
            [r2(imp - ret), "572"],
            [ret, "473"],
          ],
          [[imp, "760"]],
        ),
        "El ingreso ya se reconoció al acordarse el dividendo; ahora se cancela el 545.",
      ],
    ],
    concept: "Cobro de dividendos con retención.",
    steps: [`Retención = ${E(imp)} × 19 % = ${E(ret)}`],
  };
});

T("t6_grupo_det", 6, "asiento", (r) => {
  const n = R(r, 50, 200) * 100,
    p = R(r, 300, 800) / 100,
    g = R(r, 5, 30) * 10,
    coste = r2(n * p + g);
  const c = r2(p - R(r, 20, 80) / 100),
    rec = r2(n * c),
    det = r2(coste - rec);
  return {
    ctx: `CII adquirió el 70 % del capital de ISLA, S.A. (${n.toLocaleString("es-ES")} acciones a ${eur(p)} €/acción, con gastos de ${E(g)}). Al cierre, el importe recuperable de la participación es ${eur(c)} €/acción.`,
    q: "El asiento del deterioro al cierre es:",
    ok: asi([[det, "6960"]], [[det, "2933"]]),
    whyOk: `Participación en empresa del grupo: cartera a coste, con los gastos incluidos (${E(coste)}). Importe recuperable: ${E(rec)}. Deterioro: ${E(det)}.`,
    wrong: [
      [
        asi([[r2(n * p - rec), "6960"]], [[r2(n * p - rec), "2933"]]),
        "Olvida que los gastos de compra forman parte del coste en esta cartera.",
      ],
      [
        asi([[det, "663"]], [[det, "2403"]]),
        "Es el tratamiento de la cartera a valor razonable; las participaciones en el grupo van a coste con cuenta de deterioro.",
      ],
      [
        "No se registra: en la cartera a coste no se reconocen las pérdidas de valor",
        "Sí se reconoce el deterioro, en una cuenta correctora.",
      ],
    ],
    concept: "Activos financieros a coste: deterioro.",
    formula: "Deterioro = Coste (con gastos) − Importe recuperable",
    steps: [`Coste = ${E(coste)}`, `Recuperable = ${E(rec)}`, `Deterioro = ${E(det)}`],
  };
});

T("t6_credito", 6, "asiento", (r) => {
  const P = R(r, 10, 60) * 1000,
    i = pick(r, [0.03, 0.04, 0.05, 0.06]),
    int = r2(P * i);
  return {
    ctx: `El 1 de enero, CII vendió una máquina por ${E(P)}, con cobro aplazado a dos años y un interés del ${pc(i)} anual compuesto que se cobrará al final junto con el principal. El crédito se valora a coste amortizado.`,
    q: "El asiento a 31 de diciembre del primer año por los intereses es:",
    ok: asi([[int, "253"]], [[int, "762"]]),
    whyOk: `Intereses devengados = ${E(P)} × ${pc(i)} = ${E(int)}: aumentan el coste amortizado del crédito (253) y son ingreso financiero (762).`,
    wrong: [
      [asi([[int, "572"]], [[int, "762"]]), "Los intereses no se cobran hasta el vencimiento."],
      [
        asi([[int, "430"]], [[int, "762"]]),
        "El crédito por venta de inmovilizado no es comercial: no va a clientes.",
      ],
      [
        "No se registra nada hasta el cobro",
        "Por el devengo, los intereses se registran cada ejercicio.",
      ],
    ],
    concept: "Activos financieros a coste amortizado: créditos no comerciales.",
    formula: "Intereses = coste amortizado × tipo de interés efectivo",
    steps: [`${E(P)} × ${pc(i)} = ${E(int)}`],
  };
});

TH("t6_teo", 6, [
  {
    q: "Las inversiones financieras a valor razonable con cambios en la cuenta de pérdidas y ganancias se valorarán en cualquier momento posterior a su adquisición por:",
    ok: "El valor razonable.",
    why: "Se valoran a valor razonable y los cambios se imputan a PyG.",
    w: [
      [
        "El valor razonable o el coste histórico, tomando el menor por prudencia.",
        "No se aplica el menor entre coste y valor razonable.",
      ],
      [
        "El coste de adquisición corregido por los gastos de adquisición.",
        "Los gastos de adquisición van a gastos y la valoración posterior es a valor razonable.",
      ],
      [
        "El valor realizable neto, es decir, el valor razonable menos los gastos de enajenación.",
        "No se restan los costes de venta.",
      ],
    ],
    c: "Clasificación y valoración de activos financieros (NRV 9.ª).",
  },
  {
    q: "Los activos financieros a coste:",
    ok: "En su valoración posterior reflejan los decrementos de valor en una cuenta de deterioro.",
    why: "Se valoran por su coste menos el deterioro acumulado, que se registra en una cuenta correctora.",
    w: [
      [
        "En su valoración inicial no incorporan los gastos de adquisición al precio de adquisición.",
        "En esta cartera los costes de transacción se incluyen.",
      ],
      [
        "Calculan el deterioro por diferencia entre el valor contable y el coste amortizado.",
        "El deterioro se calcula con el importe recuperable.",
      ],
      ["No reflejan deterioros de valor.", "Sí se reconocen deterioros."],
    ],
    c: "Activos financieros a coste.",
  },
  {
    q: "Cuando una empresa vende un inmovilizado material concediendo al adquirente un crédito por el importe a cobrar a dos años, ese crédito se clasifica como:",
    ok: "Crédito no comercial y se valora a coste amortizado.",
    why: "No procede de la actividad ordinaria de ventas (no es comercial) y se mantiene para cobrar los flujos: coste amortizado.",
    w: [
      [
        "Crédito comercial y se valora a coste amortizado.",
        "La venta de inmovilizado no es una operación comercial.",
      ],
      [
        "Crédito no comercial y se valora por su valor en uso.",
        "El valor en uso no es criterio para créditos.",
      ],
      [
        "Activo financiero a coste, no sujeto a deterioro.",
        "No es la cartera a coste y los créditos sí pueden deteriorarse.",
      ],
    ],
    c: "Activos financieros a coste amortizado.",
  },
  {
    q: "En la cartera de activos financieros a valor razonable con cambios en el patrimonio neto, las variaciones del valor razonable:",
    ok: "Se imputan directamente al patrimonio neto hasta que el activo se da de baja o se deteriora, momento en que pasan a PyG.",
    why: "Es la característica de esta cartera; el deterioro, intereses, dividendos y diferencias de cambio monetarias sí van directamente a PyG.",
    w: [
      [
        "Se imputan siempre a la cuenta de pérdidas y ganancias.",
        "Eso es la cartera de valor razonable con cambios en PyG.",
      ],
      ["No se registran hasta la venta.", "Se registran al cierre, pero en el patrimonio neto."],
      ["Se registran como mayor o menor coste amortizado.", "No es coste amortizado."],
    ],
    c: "Activos financieros a valor razonable con cambios en el PN.",
  },
  {
    q: "Los dividendos acordados por la sociedad participada antes de la fecha de adquisición de sus acciones:",
    ok: "No son ingreso: se registran de forma independiente y minoran el valor contable de la inversión.",
    why: "Corresponden a resultados generados antes de la compra; por eso se pagan con el precio y lo reducen.",
    w: [
      [
        "Son ingreso financiero del ejercicio (760).",
        "Solo los generados después de la compra son ingreso.",
      ],
      ["Aumentan el valor de la inversión.", "Al contrario, la reducen."],
      ["Se registran en el patrimonio neto.", "No afectan al patrimonio neto del inversor."],
    ],
    c: "Intereses y dividendos (NRV 9.ª).",
  },
]);

/* ───────── Tema 7 · Existencias ───────── */
T("t7_compra", 7, "asiento", (r) => {
  const u = R(r, 10, 60) * 100,
    p = R(r, 20, 90),
    desc = R(r, 2, 10) * 1000,
    rap = R(r, 1, 4) * 1000;
  const base = u * p - desc,
    iva = r2(base * 0.21);
  if (base <= 0) return null;
  return {
    ctx: `El 30 de junio, CII compra ${u.toLocaleString("es-ES")} unidades de mercadería a ${p} €/unidad. Hay descuentos en factura por ${E(desc)}. También consigue descuentos que se conceden con posterioridad por volumen de compras, por ${E(rap)}. IVA del 21 %; la compra queda pendiente de pago.`,
    q: "El asiento del 30 de junio por la adquisición de las mercaderías es:",
    ok: asi(
      [
        [base, "600"],
        [iva, "472"],
      ],
      [[r2(base + iva), "400"]],
    ),
    whyOk: `Los descuentos en factura reducen el precio: ${u} × ${p} − ${E(desc)} = ${E(base)}; IVA ${E(iva)}. El rappel posterior se registrará cuando se conceda (609).`,
    wrong: [
      [
        asi(
          [
            [r2(base - rap), "600"],
            [r2((base - rap) * 0.21), "472"],
          ],
          [[r2((base - rap) * 1.21), "400"]],
        ),
        "Resta también el rappel, que aún no se ha concedido.",
      ],
      [
        asi(
          [
            [u * p, "600"],
            [iva, "472"],
          ],
          [
            [desc, "609"],
            [r2(base + iva), "400"],
          ],
        ),
        "El descuento en factura no es un rappel: reduce directamente la compra.",
      ],
      [
        asi(
          [
            [u * p, "300"],
            [r2(u * p * 0.21), "472"],
          ],
          [
            [desc, "609"],
            [r2(u * p * 1.21 - desc), "400"],
          ],
        ),
        "Las compras no se cargan a 300 (que se ajusta al cierre) y el descuento en factura no va a 609.",
      ],
    ],
    concept: "Precio de adquisición de existencias: descuentos en factura.",
    steps: [`${u} × ${p} = ${E(u * p)}`, `− ${E(desc)} = ${E(base)}`, `IVA = ${E(iva)}`],
  };
});

T("t7_rappel", 7, "asiento", (r) => {
  const x = R(r, 5, 40) * 100,
    iva = r2(x * 0.21);
  return {
    ctx: `El proveedor concede a CII un rappel de ${E(x)} + IVA del 21 % por el volumen de compras del trimestre, que descuenta de la deuda pendiente.`,
    q: "El asiento del rappel es:",
    ok: asi(
      [[r2(x + iva), "400"]],
      [
        [x, "609"],
        [iva, "472"],
      ],
    ),
    whyOk: "El rappel posterior se abona a 609 y rectifica el IVA soportado (472, al haber).",
    wrong: [
      [
        asi(
          [[r2(x + iva), "400"]],
          [
            [x, "606"],
            [iva, "472"],
          ],
        ),
        "El 606 es para descuentos por pronto pago.",
      ],
      [asi([[r2(x + iva), "400"]], [[r2(x + iva), "609"]]), "No rectifica el IVA."],
      [
        asi(
          [
            [x, "609"],
            [iva, "472"],
          ],
          [[r2(x + iva), "400"]],
        ),
        "Lados invertidos: el rappel reduce la deuda con el proveedor.",
      ],
    ],
    concept: "Descuentos sobre compras posteriores a la factura.",
  };
});

T("t7_prontopago", 7, "asiento", (r) => {
  const x = R(r, 2, 20) * 100,
    iva = r2(x * 0.21);
  return {
    ctx: `Un proveedor concede a CII, fuera de factura, un descuento por pronto pago de ${E(x)} + IVA.`,
    q: "Según el PGC, se contabiliza con cargo a 400 Proveedores y:",
    ok: asi(
      [[r2(x + iva), "400"]],
      [
        [x, "606"],
        [iva, "472"],
      ],
    ),
    whyOk:
      "El descuento por pronto pago no incluido en factura va a 606 y rectifica el IVA soportado.",
    wrong: [
      [
        asi(
          [[r2(x + iva), "400"]],
          [
            [x, ["765", "Descuentos sobre compras por pronto pago"]],
            [iva, "472"],
          ],
        ),
        "Con el PGC 2007 ya no es un ingreso financiero: la 765 es una cuenta del plan de 1990.",
      ],
      [
        asi(
          [[r2(x + iva), "400"]],
          [
            [x, "609"],
            [iva, "472"],
          ],
        ),
        "El 609 es para rappels por volumen.",
      ],
      [
        asi(
          [[r2(x + iva), "400"]],
          [
            [x, "300"],
            [iva, "472"],
          ],
        ),
        "No se abona a existencias.",
      ],
    ],
    concept: "Descuentos sobre compras por pronto pago (606).",
  };
});

T("t7_deterioro", 7, "asiento", (r) => {
  const u = R(r, 2, 8) * 100,
    cu = R(r, 4000, 6000) / 100,
    vl = r2(u * cu);
  const vnru = r2(cu + (pick(r, [-1, -1, 1]) * R(r, 20, 300)) / 100),
    vnr = r2(u * vnru),
    det = r2(vl - vnr);
  return {
    ctx: `Al cierre del ejercicio quedan en el almacén ${u} unidades del producto X, con un valor en libros de ${E(vl)}. Los comerciales estiman que su precio máximo de venta, una vez descontados los costes de venta, es de ${eur(vnru)} €/unidad.`,
    q: "El asiento al cierre por el deterioro de valor del producto X es:",
    ok:
      det > 0
        ? asi([[det, "693"]], [[det, "390"]])
        : "No debe realizarse ningún asiento en relación con el deterioro del producto X",
    whyOk:
      det > 0
        ? `VNR = ${u} × ${eur(vnru)} = ${E(vnr)}, inferior al valor en libros (${E(vl)}): deterioro de ${E(det)}.`
        : `VNR = ${u} × ${eur(vnru)} = ${E(vnr)}, superior al valor en libros (${E(vl)}): no hay deterioro.`,
    wrong:
      det > 0
        ? [
            [
              "No debe realizarse ningún asiento en relación con el deterioro del producto X",
              "El VNR es inferior al valor en libros: hay deterioro.",
            ],
            [asi([[det, "390"]], [[det, "793"]]), "Es una reversión, no una dotación."],
            [asi([[r2(det * 2), "693"]], [[r2(det * 2), "390"]]), "Importe mal calculado."],
            [
              asi([[det, "693"]], [[det, "300"]]),
              "El deterioro se registra en la cuenta correctora 390, no directamente en 300.",
            ],
          ]
        : [
            [
              asi([[-det, "693"]], [[-det, "390"]]),
              "Registra como deterioro una subida de valor: el VNR es mayor que el valor en libros.",
            ],
            [asi([[-det, "390"]], [[-det, "793"]]), "No había deterioro previo que revertir."],
            [
              asi([[-det, "300"]], [[-det, "610"]]),
              "Las existencias nunca se revalorizan por encima del coste.",
            ],
          ],
    concept: "Valoración posterior de existencias: deterioro al VNR.",
    formula: "Deterioro = Valor en libros − VNR (si es positivo)",
    steps: [
      `VNR = ${E(vnr)}`,
      `Valor en libros = ${E(vl)}`,
      det > 0 ? `Deterioro = ${E(det)}` : "Sin deterioro",
    ],
  };
});

T("t7_pmp", 7, "calculo", (r) => {
  const u1 = R(r, 2, 8) * 100,
    p1 = R(r, 10, 20),
    u2 = R(r, 2, 8) * 100,
    p2 = p1 + R(r, 1, 5),
    v = R(r, 1, (u1 + u2) / 100 - 1) * 100;
  const pm = (u1 * p1 + u2 * p2) / (u1 + u2),
    q = u1 + u2 - v,
    ok = r2(q * pm);
  if (Math.abs(pm * 10000 - Math.round(pm * 10000)) > 1e-6) return null;
  return {
    q: `Una empresa compra ${u1} unidades a ${p1} € y después ${u2} unidades a ${p2} €. Vende ${v} unidades. Aplicando el precio medio ponderado (PMP), el valor de las existencias finales es:`,
    ok: E(ok),
    whyOk: `PMP = (${u1}×${p1} + ${u2}×${p2}) / ${u1 + u2} = ${eur(pm)} €; quedan ${q} unidades: ${E(ok)}.`,
    wrong: [
      [E(r2(q * p2)), "Valora todo al último precio."],
      [E(r2(q * p1)), "Valora todo al primer precio."],
      [E(r2((q * (p1 + p2)) / 2)), "Media simple de precios, sin ponderar por unidades."],
    ],
    concept: "Métodos de asignación de valor: precio medio ponderado.",
    formula: "PMP = Σ (unidades × precio) / Σ unidades",
    steps: [`PMP = ${eur(pm)} €`, `${q} × ${eur(pm)} = ${E(ok)}`],
  };
});

TH("t7_teo", 7, [
  {
    q: "Las existencias se valorarán inicialmente atendiendo a lo siguiente:",
    ok: "Por su coste, ya sea el precio de adquisición o el coste de producción.",
    why: "NRV 10.ª: las existencias se valoran por su coste.",
    w: [
      ["A valor neto realizable.", "El VNR se usa al cierre para el deterioro."],
      ["Aplicando el coste amortizado.", "Es un criterio para instrumentos financieros."],
      [
        "Aplicando el método del precio medio ponderado o LIFO.",
        "Son métodos de asignación de valor, y LIFO no está permitido.",
      ],
    ],
    c: "Existencias: valoración inicial (NRV 10.ª).",
  },
  {
    q: "¿Cuál de estos métodos de asignación de valor a las existencias NO admite el PGC 2007?",
    ok: "LIFO (última entrada, primera salida).",
    why: "El PGC admite precio medio ponderado y FIFO; LIFO no está permitido.",
    w: [
      ["FIFO (primera entrada, primera salida).", "FIFO está permitido."],
      ["Precio medio ponderado.", "Es el método general."],
      [
        "Identificación específica para bienes no intercambiables.",
        "Es obligatoria para bienes no intercambiables.",
      ],
    ],
    c: "Métodos de asignación de valor.",
  },
  {
    q: "Un descuento que un proveedor concede, fuera de factura, porque la mercancía tenía defectos se contabiliza en:",
    ok: "608 Devoluciones de compras y operaciones similares.",
    why: "Los descuentos por defectos o incumplimiento de condiciones van a 608.",
    w: [
      ["606 Descuentos sobre compras por pronto pago.", "Es solo para pronto pago."],
      ["609 Rappels por compras.", "Es para descuentos por volumen."],
      [
        "Un menor importe de la cuenta 300 Mercaderías.",
        "Las compras se rectifican en el grupo 6.",
      ],
    ],
    c: "Descuentos sobre compras.",
  },
]);

/* ───────── Tema 8 · Deudores comerciales ───────── */
T("t8_global1", 8, "asiento", (r) => {
  const x = R(r, 5, 40) * 1000;
  return {
    ctx: `CII estima al cierre del ejercicio, siguiendo el método de estimación GLOBAL del riesgo de fallidos, un deterioro de valor del saldo de la cuenta (430) Clientes por ${E(x)}.`,
    q: "El asiento que refleja el deterioro del saldo de clientes al cierre es:",
    ok: asi([[x, "694"]], [[x, "490"]]),
    whyOk:
      "Con el método global, el deterioro se registra en la cuenta correctora 490 contra el gasto 694; el saldo de los clientes no se toca.",
    wrong: [
      [
        asi([[x, "694"]], [[x, "430"]]),
        "El deterioro no da de baja el crédito: se registra en la correctora 490.",
      ],
      [
        asi([[x, "436"]], [[x, "430"]]),
        "Reclasificar a dudoso cobro es propio del método individual, y no registra el gasto.",
      ],
      [
        "Con el método global del riesgo de fallidos solo se contabiliza la insolvencia definitiva de los clientes",
        "Al cierre se dota la estimación global.",
      ],
    ],
    concept: "Deterioro de créditos comerciales: método global.",
  };
});

T("t8_global2", 8, "asiento", (r) => {
  const x = R(r, 10, 40) * 1000,
    p = pick(r, [0.1, 0.2, 0.25]),
    y = r2(x * p);
  return {
    ctx: `Al cierre del año anterior, CII registró un deterioro global de clientes de ${E(x)}. Al cierre de este año comprueba que el ${pc(p)} de ese importe sigue sin cobrarse, sin llegar a ser incobrable, y que el resto del saldo de clientes no presenta riesgo.`,
    q: "Los asientos relacionados con el deterioro de clientes al cierre de este año son:",
    ok: asi(
      [
        [y, "694"],
        [x, "490"],
      ],
      [
        [y, "490"],
        [x, "794"],
      ],
    ),
    whyOk: `Con el método global, cada cierre se revierte entero el deterioro anterior (${E(x)}, 490 a 794) y se dota el nuevo (${E(y)}, 694 a 490).`,
    wrong: [
      [
        asi(
          [
            [r2(x - y), "650"],
            [y, "694"],
          ],
          [
            [r2(x - y), "794"],
            [y, "490"],
          ],
        ),
        "No hay incobrables definitivos: no procede el 650.",
      ],
      [
        asi(
          [
            [y, "650"],
            [r2(x - y), "490"],
          ],
          [
            [y, "430"],
            [r2(x - y), "794"],
          ],
        ),
        "El saldo pendiente no es incobrable: no se da de baja el cliente.",
      ],
      [asi([[y, "694"]], [[y, "490"]]), "Falta revertir el deterioro del año anterior."],
    ],
    concept: "Método global: reversión y nueva dotación.",
    steps: [`Reversión: ${E(x)}`, `Nueva dotación: ${E(x)} × ${pc(p)} = ${E(y)}`],
  };
});

T("t8_descuento", 8, "asiento", (r) => {
  const N = R(r, 5, 30) * 1000,
    i = pick(r, [0.04, 0.05, 0.06, 0.08]),
    t = pick(r, [30, 45, 60, 90]),
    com = R(r, 2, 8) * 10;
  const int = r2((N * i * t) / 360),
    liq = r2(N - int - com);
  return {
    ctx: `CII descuenta en el banco una letra de ${E(N)} que vence dentro de ${t} días. Tipo de descuento ${pc(i)} anual (año comercial de 360 días); comisión de ${E(com)}.`,
    q: "El asiento del descuento es:",
    ok: asi(
      [
        [liq, "572"],
        [int, "665"],
        [com, "626"],
      ],
      [[N, "5208"]],
    ),
    whyOk: `Intereses = ${E(N)} × ${pc(i)} × ${t}/360 = ${E(int)}; líquido = ${E(N)} − ${E(int)} − ${E(com)} = ${E(liq)}. El descuento crea una deuda con el banco (5208) hasta que el cliente pague.`,
    wrong: [
      [
        asi(
          [
            [liq, "572"],
            [int, "665"],
            [com, "626"],
          ],
          [[N, "4310"]],
        ),
        "Descontar no da de baja el efecto: se mantiene el riesgo y se reconoce la deuda 5208.",
      ],
      [
        asi(
          [
            [r2(N - (N * i * t) / 365 - com), "572"],
            [r2((N * i * t) / 365), "665"],
            [com, "626"],
          ],
          [[N, "5208"]],
        ),
        "Usa 365 días; el descuento comercial usa 360.",
      ],
      [
        asi(
          [
            [r2(N - int), "572"],
            [int, "665"],
          ],
          [[N, "5208"]],
        ),
        "Olvida la comisión.",
      ],
    ],
    concept: "Descuento de efectos comerciales.",
    formula: "Intereses = N × i × t / 360;  Líquido = N − intereses − comisiones",
    steps: [`Intereses = ${E(int)}`, `Líquido = ${E(liq)}`],
  };
});

T("t8_incobrable", 8, "asiento", (r) => {
  const x = R(r, 2, 20) * 500;
  return {
    ctx: `Un cliente de CII, clasificado como de dudoso cobro (436) y con un deterioro dotado por ${E(x)} (490), es declarado definitivamente insolvente. Su deuda es de ${E(x)}.`,
    q: "Los asientos que proceden son:",
    ok: asi(
      [
        [x, "650"],
        [x, "490"],
      ],
      [
        [x, "436"],
        [x, "794"],
      ],
    ),
    whyOk:
      "Se da de baja el crédito como pérdida definitiva (650) y se revierte el deterioro dotado, que ya no es necesario (490 a 794).",
    wrong: [
      [
        asi([[x, "694"]], [[x, "436"]]),
        "La pérdida definitiva va a 650, y hay que aplicar el deterioro ya dotado.",
      ],
      [asi([[x, "650"]], [[x, "436"]]), "Falta revertir el deterioro dotado."],
      [
        asi([[x, "490"]], [[x, "436"]]),
        "Cancela el crédito contra el deterioro sin pasar por resultados: el PGC registra la pérdida y la reversión.",
      ],
    ],
    concept: "Créditos incobrables: método individual.",
  };
});

TH("t8_teo", 8, [
  {
    q: "En el factoring CON recurso, la empresa que cede las facturas:",
    ok: "Mantiene el crédito en clientes y reconoce una deuda por el anticipo recibido (5209).",
    why: "Sigue soportando el riesgo de impago, así que no puede dar de baja el crédito.",
    w: [
      ["Da de baja el crédito de clientes.", "Eso ocurre en el factoring sin recurso."],
      [
        "Registra el anticipo como un ingreso financiero.",
        "El anticipo es una deuda, no un ingreso.",
      ],
      ["No registra nada hasta que el cliente pague.", "Recibe dinero: debe registrar la deuda."],
    ],
    c: "Factoring con y sin recurso.",
  },
  {
    q: "Cuando un efecto descontado resulta impagado al vencimiento:",
    ok: "El banco carga el nominal a la empresa (5208 a 572) y el efecto pasa a impagados (4315 a 4311).",
    why: "La empresa debe devolver al banco el importe anticipado y el crédito contra el cliente pasa a impagado.",
    w: [
      [
        "El banco asume la pérdida y la empresa no registra nada.",
        "En el descuento la empresa mantiene el riesgo.",
      ],
      [
        "Se registra directamente como pérdida incobrable (650).",
        "Aún no es incobrable: es un impagado.",
      ],
      [
        "Se cancela la deuda 5208 contra la cuenta 4310.",
        "El efecto descontado está en 4311 y pasa a 4315.",
      ],
    ],
    c: "Efectos comerciales impagados.",
  },
]);

/* ───────── Tema 9 · Financiación básica ───────── */
T("t9_ampliacion", 9, "asiento", (r) => {
  const n = R(r, 10, 80) * 1000,
    vn = pick(r, [1, 2, 5, 10]),
    pr = pick(r, [1.1, 1.2, 1.25, 1.3, 1.5]);
  const nom = n * vn,
    em = r2(nom * pr),
    prima = r2(em - nom),
    des = r2(nom * 0.25 + prima),
    pend = r2(nom * 0.75);
  return {
    ctx: `CII, S.A. amplía capital emitiendo ${n.toLocaleString("es-ES")} acciones de ${vn} € de valor nominal al ${eur(pr * 100)} % de su nominal. La suscripción y el desembolso mínimo legal para las S.A. se realizan el 1 de septiembre.`,
    q: "El asiento de suscripción y desembolso mínimo de las acciones es:",
    ok: asi(
      [
        [des, "572"],
        [pend, "103"],
      ],
      [[em, "190"]],
    ),
    whyOk: `Valor de emisión ${E(em)} = nominal ${E(nom)} + prima ${E(prima)}. Desembolso mínimo: 25 % del nominal (${E(nom * 0.25)}) + toda la prima (${E(prima)}) = ${E(des)}; pendiente: 75 % del nominal = ${E(pend)}.`,
    wrong: [
      [
        asi(
          [
            [r2(em * 0.25), "572"],
            [r2(em * 0.75), "103"],
          ],
          [[em, "190"]],
        ),
        "Desembolsa el 25 % del valor de emisión: la prima se desembolsa entera.",
      ],
      [
        asi(
          [
            [r2(nom * 0.25), "572"],
            [r2(em - nom * 0.25), "103"],
          ],
          [[em, "190"]],
        ),
        "Olvida desembolsar la prima, que se paga íntegra.",
      ],
      [
        asi(
          [
            [des, "572"],
            [pend, "103"],
          ],
          [[em, "100"]],
        ),
        "El capital social (100) solo se abona al inscribir la ampliación.",
      ],
    ],
    concept: "Ampliación de capital: desembolso mínimo legal.",
    formula: "Desembolso mínimo = 25 % del nominal + 100 % de la prima",
    steps: [
      `Nominal = ${E(nom)}; prima = ${E(prima)}`,
      `Desembolso = ${E(des)}`,
      `Pendiente = ${E(pend)}`,
    ],
  };
});

T("t9_gastos", 9, "asiento", (r) => {
  const g = R(r, 2, 15) * 1000;
  return {
    ctx: `Los gastos relacionados con una ampliación de capital dineraria de CII (notaría, registro, etc.) ascienden a ${E(g)} y se pagan por banco. (Sin IVA.)`,
    q: "El asiento del pago de los gastos de la ampliación es:",
    ok: asi([[g, "113"]], [[g, "572"]]),
    whyOk:
      "Los gastos de las transacciones con instrumentos de patrimonio propio se registran directamente contra el patrimonio neto, como menores reservas.",
    wrong: [
      [asi([[g, "623"]], [[g, "572"]]), "No son gasto del ejercicio: van contra reservas."],
      [asi([[g, "201"]], [[g, "572"]]), "No son un activo de desarrollo."],
      [asi([[g, "480"]], [[g, "572"]]), "No son gastos anticipados."],
    ],
    concept: "Gastos de ampliación de capital (NRV 9.ª, 4).",
  };
});

T("t9_vtc", 9, "calculo", (r) => {
  const a = R(r, 2, 10) * 100000,
    vtc = pick(r, [1.5, 2, 2.5, 3, 4]),
    pn = a * vtc,
    prop = pick(r, [2, 4, 5]),
    nw = a / prop;
  const em = pick(r, [1, 1.5, 2]);
  if (em >= vtc) return null;
  const desp = r2((a * vtc + nw * em) / (a + nw)),
    dsus = r2(vtc - desp);
  return {
    ctx: `CII tiene un capital de ${a.toLocaleString("es-ES")} acciones de 1 € de nominal y un patrimonio neto de ${E(pn)}. Amplía capital en la proporción de 1 acción nueva por cada ${prop} antiguas, emitidas a ${eur(em)} €.`,
    q: "El valor teórico del derecho de suscripción preferente es:",
    ok: E(dsus),
    whyOk: `VTC antes = ${E(pn)} / ${a} = ${eur(vtc)} €. VTC después = (${a} × ${eur(vtc)} + ${nw} × ${eur(em)}) / ${a + nw} = ${eur(desp)} €. Derecho = ${eur(vtc)} − ${eur(desp)} = ${E(dsus)}.`,
    wrong: [
      [
        E(r2(vtc - em)),
        "Resta el precio de emisión al VTC: el derecho es la caída del VTC por la ampliación.",
      ],
      [
        E(r2((vtc - em) / prop)),
        "Divide por la proporción, pero hay que dividir por (antiguas + nuevas) por acción antigua.",
      ],
      [E(desp), "Es el VTC después de la ampliación, no el derecho."],
    ],
    concept: "Valor teórico contable y derecho de suscripción.",
    formula: "VTC después = (a·VTC antes + n·E) / (a + n);  Derecho = VTC antes − VTC después",
    steps: [`VTC antes = ${eur(vtc)}`, `VTC después = ${eur(desp)}`, `Derecho = ${E(dsus)}`],
  };
});

T("t9_aplicacion", 9, "asiento", (r) => {
  const cap = R(r, 2, 8) * 100000,
    B = R(r, 6, 20) * 10000,
    rlTope = cap * 0.2;
  const rl0 = rlTope - R(r, 1, 9) * 1000,
    rl = Math.min(B * 0.1, rlTope - rl0);
  const dpc = pick(r, [0.05, 0.1]),
    dt = dpc * 2,
    dac = cap * dpc,
    dtot = cap * dt;
  const vol = R(r, 1, 5) * 1000,
    rem = r2(B - rl - dtot - vol);
  if (rem < 0 || rl === B * 0.1) return null;
  const D: RawLine[] = [[B, "129"]];
  const ok = asi(
    D,
    lines(
      [
        [rl, "112"],
        [dac, "557"],
        [r2(dtot - dac), "526"],
        [vol, "113"],
      ],
      rem > 0 ? [[rem, "120"]] : [],
    ),
  );
  return {
    ctx: `CII, S.A. obtiene un beneficio de ${E(B)}. Su capital es de ${E(cap)} (totalmente desembolsado) y la reserva legal tiene un saldo de ${E(rl0)}. Durante el ejercicio repartió un dividendo a cuenta del ${pc(dpc)} del capital. La junta aprueba: dotar la reserva legal con el 10 % del beneficio sin sobrepasar el mínimo legal; dividendo total del ${pc(dt)} del capital; ${E(vol)} a reservas voluntarias y el resto a remanente.`,
    q: "El asiento de aplicación del resultado es:",
    ok,
    whyOk: `Reserva legal: el 10 % (${E(B * 0.1)}) superaría el 20 % del capital (${E(rlTope)}); solo faltan ${E(rl)}. Dividendo total ${E(dtot)}: ${E(dac)} ya entregados a cuenta (se abona 557) y ${E(dtot - dac)} complementario (526). Remanente: ${E(rem)}.`,
    wrong: [
      [
        asi(
          D,
          (
            [
              [rl, "112"],
              [dtot, "526"],
              [vol, "113"],
              [r2(B - rl - dtot - vol), "120"],
            ] as RawLine[]
          ).filter(([importe]) => importe > 0),
        ),
        "Olvida que el dividendo a cuenta ya se pagó: hay que abonar 557 y solo el complementario va a 526.",
      ],
      [
        asi(D, [
          [r2(B * 0.1), "112"],
          [dac, "557"],
          [r2(dtot - dac), "526"],
          [r2(B - B * 0.1 - dtot), "113"],
        ]),
        "Dota el 10 % entero a reserva legal sin respetar el tope del 20 % del capital.",
      ],
      [
        asi(D, [
          [rl, "112"],
          [dac, "557"],
          [r2(dtot - dac), "526"],
          [r2(vol + rem), "113"],
        ]),
        "Lleva el resto a reservas voluntarias en lugar de a remanente.",
      ],
    ],
    concept: "Aplicación del resultado.",
    formula: "Reserva legal = mín {10 % beneficio; 20 % capital − saldo}",
    steps: [
      `Tope reserva legal = ${E(rlTope)} − ${E(rl0)} = ${E(rlTope - rl0)}`,
      `Dotación = ${E(rl)}`,
      `Dividendos = ${E(dtot)} (a cuenta ${E(dac)})`,
      `Remanente = ${E(rem)}`,
    ],
  };
});

T("t9_div_balance", 9, "calculo", (r) => {
  const r0 = R(r, 80, 200) * 1000 + R(r, 0, 9) * 100,
    res = R(r, 50, 120) * 1000 + R(r, 0, 9) * 100,
    toRes = R(r, 10, Math.floor(res / 1000) - 10) * 1000 + R(r, 0, 9) * 100;
  const r1 = r0 + toRes,
    div = res - toRes;
  if (div <= 0) return null;
  return {
    ctx: `El patrimonio neto de CII era: a 31/12/2020, capital 60.000, reservas ${eur(r0)} y resultado del ejercicio ${eur(res)}; a 31/12/2021, capital 60.000 y reservas ${eur(r1)}. El resultado de 2020 se destinó solo a reservas y dividendos, y la variación de reservas se debe únicamente a ese reparto.`,
    q: "El importe de los dividendos repartidos con el resultado de 2020 es:",
    ok: E(div),
    whyOk: `Las reservas aumentaron ${E(r1)} − ${E(r0)} = ${E(toRes)}; el resto del resultado fue a dividendos: ${E(res)} − ${E(toRes)} = ${E(div)}.`,
    wrong: [
      [E(toRes), "Es lo destinado a reservas, no los dividendos."],
      ["0 €", "Las reservas no recogieron todo el resultado."],
      [E(res), "Es todo el resultado; una parte fue a reservas."],
    ],
    concept: "Aplicación del resultado: deducir los dividendos.",
    formula: "Dividendos = Resultado − Aumento de reservas",
    steps: [`Aumento de reservas = ${E(toRes)}`, `Dividendos = ${E(div)}`],
  };
});

T("t9_acc_propias", 9, "asiento", (r) => {
  const n = R(r, 2, 10) * 1000,
    pc0 = R(r, 500, 900) / 100,
    pv = r2(pc0 + (pick(r, [1, -1]) * R(r, 50, 200)) / 100),
    g = R(r, 1, 5) * 100;
  const vl = r2(n * pc0),
    neto = r2(n * pv - g),
    d = r2(neto - vl);
  return {
    ctx: `CII vende ${n.toLocaleString("es-ES")} acciones propias que había adquirido a ${eur(pc0)} €/acción. Las vende a ${eur(pv)} €/acción con gastos de ${E(g)}.`,
    q: "El asiento de la venta es:",
    ok:
      d >= 0
        ? asi(
            [[neto, "572"]],
            [
              [vl, "108"],
              [d, "113"],
            ],
          )
        : asi(
            [
              [neto, "572"],
              [-d, "113"],
            ],
            [[vl, "108"]],
          ),
    whyOk: `La diferencia entre lo cobrado (${E(neto)}) y el valor en libros (${E(vl)}) es ${eur(d)} € y va a reservas voluntarias, nunca a resultados.`,
    wrong: [
      [
        d >= 0
          ? asi(
              [[neto, "572"]],
              [
                [vl, "108"],
                [d, "766"],
              ],
            )
          : asi(
              [
                [neto, "572"],
                [-d, "666"],
              ],
              [[vl, "108"]],
            ),
        "Las operaciones con acciones propias no generan resultados: la diferencia va a reservas.",
      ],
      [
        d >= 0
          ? asi(
              [[neto, "572"]],
              [
                [vl, "108"],
                [d, "100"],
              ],
            )
          : asi(
              [
                [neto, "572"],
                [-d, "100"],
              ],
              [[vl, "108"]],
            ),
        "No afecta al capital social.",
      ],
      [
        d >= 0
          ? asi(
              [[r2(n * pv), "572"]],
              [
                [vl, "108"],
                [r2(n * pv - vl), "113"],
              ],
            )
          : asi(
              [
                [r2(n * pv), "572"],
                [r2(vl - n * pv), "113"],
              ],
              [[vl, "108"]],
            ),
        "Olvida restar los gastos de la venta.",
      ],
    ],
    concept: "Acciones propias: enajenación.",
    steps: [`Neto = ${E(neto)}`, `VL = ${E(vl)}`, `Diferencia a 113 = ${eur(d)} €`],
  };
});

T("t9_div_pago", 9, "asiento", (r) => {
  const x = R(r, 10, 90) * 1000,
    ret = r2(x * 0.19);
  return {
    ctx: `CII paga a sus accionistas el dividendo acordado de ${E(x)}, practicando una retención del 19 %.`,
    q: "El asiento del pago es:",
    ok: asi(
      [[x, "526"]],
      [
        [r2(x - ret), "572"],
        [ret, "4751"],
      ],
    ),
    whyOk: `CII paga el neto (${E(r2(x - ret))}) y debe ingresar en Hacienda la retención practicada (${E(ret)}, 4751).`,
    wrong: [
      [
        asi(
          [[x, "526"]],
          [
            [r2(x - ret), "572"],
            [ret, "473"],
          ],
        ),
        "El 473 lo usa quien soporta la retención (el accionista), no quien la practica.",
      ],
      [
        asi(
          [[x, "557"]],
          [
            [r2(x - ret), "572"],
            [ret, "4751"],
          ],
        ),
        "El 557 se carga al acordar un dividendo a cuenta; aquí se cancela la deuda 526.",
      ],
      [asi([[x, "526"]], [[x, "572"]]), "No practica la retención."],
    ],
    concept: "Pago de dividendos con retención.",
  };
});

TH("t9_teo", 9, [
  {
    q: "Cuando se produce la venta de acciones propias obteniendo un beneficio, el resultado de la venta se contabilizará:",
    ok: "Abonando la cuenta de reservas voluntarias.",
    why: "Las operaciones con instrumentos de patrimonio propio no generan resultados: la diferencia va a reservas.",
    w: [
      [
        "Abonando la cuenta de beneficios por inversiones financieras.",
        "No son activos financieros ni generan resultados.",
      ],
      ["Abonando la cuenta capital social.", "No afecta al capital."],
      [
        "Cargando la cuenta de reservas voluntarias.",
        "Un beneficio aumenta las reservas: se abona.",
      ],
    ],
    c: "Acciones propias (NRV 9.ª, 4).",
  },
  {
    q: "En relación con el valor teórico contable de una acción, ¿qué afirmación es cierta?",
    ok: "La cuenta de acciones emitidas recoge el valor de emisión, que puede coincidir con el valor teórico contable.",
    why: "La 190 se carga por el valor de emisión, que la empresa puede fijar igual al VTC.",
    w: [
      [
        "Si una sociedad emite acciones a la par, se pide un desembolso igual al valor teórico contable.",
        "A la par significa por el nominal.",
      ],
      [
        "Si el valor teórico contable es menor que el nominal, la sociedad tiene una buena situación patrimonial.",
        "Indica pérdidas acumuladas.",
      ],
      [
        "Se obtiene multiplicando el valor nominal de una acción por el total de acciones en circulación.",
        "Eso es el capital social; el VTC es PN / n.º de acciones.",
      ],
    ],
    c: "Valor teórico contable.",
  },
  {
    q: "La reserva legal de una sociedad anónima:",
    ok: "Se dota con el 10 % del beneficio hasta que alcance, al menos, el 20 % del capital social.",
    why: "Es la obligación de la Ley de Sociedades de Capital (art. 274).",
    w: [
      [
        "Se dota con el 20 % del beneficio hasta alcanzar el 10 % del capital.",
        "Los porcentajes están intercambiados.",
      ],
      [
        "Es de libre disposición.",
        "Es indisponible salvo para compensar pérdidas o ampliar capital en la parte que supere el 10 % del capital.",
      ],
      [
        "Solo es obligatoria si la sociedad cotiza en bolsa.",
        "Es obligatoria para todas las sociedades de capital.",
      ],
    ],
    c: "Reservas: reserva legal.",
  },
]);

/* ───────── Tema 10 · Subvenciones ───────── */
T("t10_concesion", 10, "asiento", (r) => {
  const ex = R(r, 5, 20) * 1000,
    cap = R(r, 10, 40) * 1000;
  return {
    ctx: `El 1 de enero, a CII le conceden y cobra dos subvenciones no reintegrables de la Comunidad Autónoma: la primera, de ${E(ex)}, para garantizar una rentabilidad mínima durante el ejercicio; la segunda, de ${E(cap)}, para construir un almacén.`,
    q: "El asiento cuando le conceden y cobra las dos subvenciones es:",
    ok: asi(
      [[ex + cap, "572"]],
      [
        [ex, "740"],
        [cap, "940"],
      ],
    ),
    whyOk:
      "La de rentabilidad mínima es de explotación: ingreso del ejercicio (740). La del almacén es de capital: ingreso imputado al patrimonio neto (940), que al cierre irá a 130.",
    wrong: [
      [
        asi([[ex + cap, "572"]], [[ex + cap, "940"]]),
        "La subvención de rentabilidad mínima es de explotación (740).",
      ],
      [
        asi(
          [[ex + cap, "572"]],
          [
            [ex, "740"],
            [cap, "130"],
          ],
        ),
        "Con el PGC normal, la de capital pasa primero por el grupo 9 (940) y se regulariza al cierre a 130.",
      ],
      [
        asi(
          [[ex + cap, "572"]],
          [
            [ex, "740"],
            [cap, "746"],
          ],
        ),
        "La de capital no se lleva a resultados al cobrarla: se imputa a medida que se amortiza el bien.",
      ],
    ],
    concept: "Subvenciones de explotación y de capital (NRV 18.ª).",
  };
});

T("t10_imput", 10, "asiento", (r) => {
  const C = R(r, 10, 60) * 1000,
    pct = pick(r, [0.5, 0.6, 0.8, 1]),
    S = C * pct,
    n = pick(r, [4, 5, 10]),
    m = pick(r, [12, 9, 6, 3]);
  const am = r2(((C / n) * m) / 12),
    imp = r2(((S / n) * m) / 12);
  if (Math.abs(imp * 100 - Math.round(imp * 100)) > 1e-6) return null;
  const meses =
    m === 12
      ? "desde el 1 de enero"
      : `desde el 1 de ${["", "", "", "abril", "", "", "julio", "", "", "octubre"][12 - m]}`;
  return {
    ctx: `CII recibió una subvención oficial de capital no reintegrable de ${E(S)} (${pc(pct)} del precio de una máquina de ${E(C)}). La máquina funciona ${meses} del ejercicio, tiene una vida útil de ${n} años y se amortiza linealmente.`,
    q: "El asiento al cierre de transferencia de la subvención al resultado del ejercicio es:",
    ok: asi([[imp, "840"]], [[imp, "746"]]),
    whyOk: `Se imputa en proporción a la amortización: ${E(S)} / ${n} × ${m}/12 = ${E(imp)} (la amortización de la máquina es ${E(am)}).`,
    wrong: [
      [
        asi([[imp, "746"]], [[imp, "130"]]),
        "Lados y cuentas equivocados: la transferencia se hace 840 a 746 y después 130 a 840.",
      ],
      [
        asi([[am, "840"]], [[am, "746"]]),
        "Transfiere la amortización entera; solo se transfiere la parte financiada por la subvención.",
      ],
      [
        asi([[r2(S / n), "840"]], [[r2(S / n), "746"]]),
        m === 12 ? "Usa la vida útil equivocada." : "No prorratea los meses de funcionamiento.",
      ],
      [
        "En el ejercicio no hay que transferir ningún importe a la cuenta de PyG",
        "La máquina ya se está amortizando: la subvención se imputa al mismo ritmo.",
      ],
    ],
    concept: "Imputación a resultados de subvenciones de capital.",
    formula: "Imputación = Subvención × Amortización del año / Coste del bien",
    steps: [`Amortización = ${E(am)}`, `Imputación = ${E(S)} × ${E(am)} / ${E(C)} = ${E(imp)}`],
  };
});

T("t10_nofunc", 10, "asiento", (r) => {
  const S = R(r, 10, 40) * 1000,
    y = pick(r, [2024, 2025]);
  return {
    ctx: `El 1 de enero de 2022, CII cobra una subvención oficial de capital no reintegrable de ${E(S)} para construir un almacén durante 2022 y 2023, que entrará en funcionamiento en ${y} y se amortizará en 10 años.`,
    q: "El asiento al cierre de 2022 de transferencia de la subvención al resultado del ejercicio es:",
    ok: "Con relación a la subvención, en 2022 no hay que transferir ningún importe a la cuenta de PyG",
    whyOk:
      "La subvención se imputa al ritmo de la amortización; el almacén aún no se amortiza porque no está en funcionamiento.",
    wrong: [
      [
        asi([[r2(S / 10), "840"]], [[r2(S / 10), "746"]]),
        "Imputa una décima parte aunque el almacén aún no se amortiza.",
      ],
      [
        asi([[r2(S / 10), "746"]], [[r2(S / 10), "130"]]),
        "Cuentas y lados equivocados, y no procede imputar nada.",
      ],
      [asi([[S, "840"]], [[S, "746"]]), "No se imputa toda la subvención de golpe."],
    ],
    concept: "Imputación de subvenciones de capital: bien aún no amortizable.",
  };
});

TH("t10_teo", 10, [
  {
    q: "Las subvenciones de explotación que reciben las empresas para compensar pérdidas del ejercicio deben figurar en:",
    ok: "La cuenta de pérdidas y ganancias.",
    why: "Son ingresos del ejercicio en que se conceden (740).",
    w: [
      [
        "El patrimonio neto, pero no dentro de los fondos propios.",
        "Ahí van las de capital (130).",
      ],
      ["El pasivo no corriente.", "Solo las reintegrables son pasivo."],
      [
        "El patrimonio neto, dentro de los fondos propios.",
        "Solo las aportaciones de socios van a fondos propios.",
      ],
    ],
    c: "Subvenciones de explotación.",
  },
  {
    q: "El concepto contable de subvenciones de capital se refiere a cantidades que reciben las empresas para:",
    ok: "Financiar su estructura fija.",
    why: "Las de capital financian inmovilizado; las de explotación, el funcionamiento o déficits.",
    w: [
      [
        "Compensar los déficits en los que hayan incurrido.",
        "Eso es una subvención de explotación.",
      ],
      [
        "Su posterior devolución sin intereses.",
        "Serían reintegrables (pasivo), no una subvención.",
      ],
      ["Asegurar una rentabilidad mínima.", "Eso es una subvención de explotación."],
    ],
    c: "Clasificación de las subvenciones.",
  },
  {
    q: "Una empresa recibe una donación de unos elementos de transporte con una vida útil restante de tres años. La empresa receptora debe contabilizar:",
    ok: "Un incremento en el patrimonio neto equivalente al valor razonable de los bienes recibidos, que imputará a resultados en los tres ejercicios de vida útil de los bienes.",
    why: "Las donaciones no reintegrables de terceros se tratan como subvenciones de capital: al PN por su valor razonable y a resultados con la amortización.",
    w: [
      [
        "Un ingreso en la cuenta de resultados del ejercicio por el valor razonable de los bienes recibidos.",
        "No va todo a resultados de golpe.",
      ],
      [
        "Una pérdida de explotación por el valor razonable de los bienes recibidos.",
        "La pérdida la registra el donante.",
      ],
      [
        "Una aportación de los propietarios en el patrimonio neto por el valor contable de los bienes.",
        "Solo si el donante fuera socio, y siempre por valor razonable.",
      ],
    ],
    c: "Donaciones y legados (NRV 18.ª).",
  },
  {
    q: "Una subvención que todavía puede tener que devolverse porque no se han cumplido sus condiciones se registra como:",
    ok: "Un pasivo (172 Deudas a l/p transformables en subvenciones).",
    why: "Mientras sea reintegrable es un pasivo; cuando se cumplen las condiciones pasa al patrimonio neto.",
    w: [
      ["Un ingreso del ejercicio.", "No es ingreso mientras deba devolverse."],
      ["Patrimonio neto (130).", "Solo cuando sea no reintegrable."],
      ["Fondos propios (118).", "Solo las aportaciones de socios."],
    ],
    c: "Subvenciones reintegrables.",
  },
]);
