import type { Template } from "@/lib/engine";
import { pick, round2 } from "@/lib/engine";
import { amount, entry, eur, inverted, iva, line, swapAccount } from "./helpers";

const A = (id: string, tema: number, generate: Template["generate"]): Template => ({
  id,
  tema,
  kind: "assentament",
  generate,
});

// ───────────── Tema 6 · Immobilitzat ─────────────

export const tema6: Template[] = [
  A("t6_alta_maquinaria", 6, (r) => {
    const b = amount(r, 5000, 60000, 1000);
    const q = iva(b);
    const ok = entry([line(b, "213"), line(q, "472")], [line(b + q, "523")]);
    return {
      prompt: `Comprem una màquina per ${eur(b)} més IVA. La pagarem d'aquí a sis mesos.`,
      correct: ok,
      correctWhy:
        "La màquina és immobilitzat (213); el deute per comprar immobilitzat a curt termini va al 523, no al 400.",
      concept:
        "Deutes per compra d'immobilitzat: 523 (c/t) o 173 (l/t). El 400 és només per a mercaderies i aprovisionaments.",
      wrong: [
        [
          swapAccount(ok, "523", "400"),
          "El 400 és per a proveïdors de mercaderies; per a l'immobilitzat és el 523.",
        ],
        [
          swapAccount(ok, "213", "600"),
          "Una màquina no és una compra de mercaderies: és immobilitzat (213).",
        ],
        [
          swapAccount(ok, "523", "173"),
          "Es paga en sis mesos: és curt termini (523), no llarg (173).",
        ],
        [
          entry([line(b + q, "213")], [line(b + q, "523")]),
          "L'IVA suportat és deduïble: no forma part del cost.",
        ],
      ],
    };
  }),
  A("t6_amortitzacio", 6, (r) => {
    const cost = amount(r, 10000, 80000, 1000);
    const vr = pick(r, [0, 1000, 2000, 5000]);
    const anys = pick(r, [4, 5, 8, 10]);
    const q = round2((cost - vr) / anys);
    const ok = entry([line(q, "681")], [line(q, "281")]);
    return {
      context: `Un element de transport va costar ${eur(cost)}, té una vida útil de ${anys} anys i un valor residual de ${eur(vr)}. S'amortitza linealment.`,
      prompt: "Quin és l'assentament d'amortització anual?",
      correct: ok,
      correctWhy: `Quota = (${eur(cost)} − ${eur(vr)}) / ${anys} = ${eur(q)}: despesa al 681 i amortització acumulada al 281.`,
      concept: "Quota lineal = (cost − valor residual) / vida útil.",
      wrong: [
        [
          entry([line(round2(cost / anys), "681")], [line(round2(cost / anys), "281")]),
          "Cal restar el valor residual abans de dividir.",
        ],
        [
          entry([line(q, "681")], [line(q, "218")]),
          "No es rebaixa l'actiu directament: es fa servir el 281.",
        ],
        [inverted(ok), "Està girat."],
        [
          entry([line(q, "680")], [line(q, "280")]),
          "És immobilitzat material (681/281), no intangible (680/280).",
        ],
      ],
    };
  }),
  A("t6_deteriorament_immobilitzat", 6, (r) => {
    const d = amount(r, 1000, 10000);
    const ok = entry([line(d, "691")], [line(d, "291")]);
    return {
      prompt: `Al tancament, el valor recuperable d'una màquina és ${eur(d)} inferior al seu valor comptable.`,
      correct: ok,
      correctWhy: "Pèrdua per deteriorament al 691 contra el corrector 291.",
      concept: "Deteriorament de l'immobilitzat material: 691 a 291. Reversió: 291 a 791.",
      wrong: [
        [
          entry([line(d, "681")], [line(d, "281")]),
          "No és amortització: és una pèrdua de valor extraordinària (691).",
        ],
        [
          entry([line(d, "691")], [line(d, "213")]),
          "Es fa servir el corrector 291, no es rebaixa la màquina directament.",
        ],
        [entry([line(d, "291")], [line(d, "791")]), "Això és una reversió."],
        [inverted(ok), "Està girat."],
      ],
    };
  }),
  A("t6_venda_immobilitzat", 6, (r) => {
    const cost = amount(r, 10000, 50000, 1000);
    const aa = amount(r, 2000, cost - 2000, 1000);
    const vc = cost - aa;
    const preu = vc + amount(r, 500, 5000);
    const q = iva(preu);
    const ben = preu - vc;
    const ok = entry(
      [line(preu + q, "572"), line(aa, "281")],
      [line(cost, "213"), line(q, "477"), line(ben, "771")],
    );
    return {
      prompt: `Venem per ${eur(preu)} més IVA, cobrats per banc, una màquina que va costar ${eur(cost)} i té una amortització acumulada de ${eur(aa)}.`,
      correct: ok,
      correctWhy: `Valor comptable = ${eur(cost)} − ${eur(aa)} = ${eur(vc)}. Preu − valor comptable = ${eur(ben)} de benefici (771). Es dona de baixa el cost i l'amortització acumulada.`,
      concept:
        "En vendre: baixa del cost (213) i de l'amortització acumulada (281); la diferència amb el preu és benefici (771) o pèrdua (671).",
      wrong: [
        [
          entry([line(preu + q, "572")], [line(vc, "213"), line(q, "477"), line(ben, "771")]),
          "Cal donar de baixa el cost sencer i l'amortització acumulada, no el valor net.",
        ],
        [
          entry(
            [line(preu + q, "572"), line(aa, "281")],
            [line(cost, "213"), line(q, "477"), line(ben, "700")],
          ),
          "El benefici en la venda d'immobilitzat va al 771, no a vendes (700).",
        ],
        [
          entry(
            [line(preu + q, "572"), line(aa, "281"), line(ben, "671")],
            [line(cost + ben * 2, "213"), line(q, "477")],
          ),
          "Hi ha benefici, no pèrdua.",
        ],
        [
          entry([line(preu, "572"), line(aa, "281")], [line(cost, "213"), line(ben, "771")]),
          "La venda d'immobilitzat porta IVA repercutit.",
        ],
      ],
    };
  }),
];

// ───────────── Tema 7 · Patrimoni net ─────────────

export const tema7: Template[] = [
  A("t7_constitucio", 7, (r) => {
    const cap = amount(r, 60000, 300000, 10000);
    const pct = pick(r, [0.25, 0.5, 0.75]);
    const des = round2(cap * pct);
    const ok = entry([line(des, "572"), line(cap - des, "103")], [line(cap, "100")]);
    return {
      prompt: `Es constitueix una societat anònima amb un capital de ${eur(cap)}. Els socis desemborsen el ${pct * 100} % per banc i la resta queda pendent sense exigir.`,
      correct: ok,
      correctWhy: `Capital al 100 pel total; el que s'ingressa (${eur(des)}) al 572 i el pendent no exigit (${eur(cap - des)}) al 103, que resta del PN.`,
      concept: "Desemborsaments pendents: no exigits (103, PN en negatiu); exigits (558, actiu).",
      wrong: [
        [
          entry([line(des, "572"), line(cap - des, "558")], [line(cap, "100")]),
          "No s'ha exigit: és el 103, no el 558.",
        ],
        [
          entry([line(des, "572")], [line(des, "100")]),
          "El capital es registra pel total subscrit.",
        ],
        [
          entry([line(des, "572"), line(cap - des, "103")], [line(cap, "170")]),
          "El capital és patrimoni net (100), no un deute.",
        ],
        [entry([line(cap, "572")], [line(cap, "100")]), "Només s'ingressa la part desemborsada."],
      ],
    };
  }),
  A("t7_exigir_desemborsament", 7, (r) => {
    const p = amount(r, 10000, 100000, 5000);
    const ok = entry([line(p, "558")], [line(p, "103")]);
    return {
      prompt: `L'empresa exigeix als socis ${eur(p)} del capital pendent de desemborsar.`,
      correct: ok,
      correctWhy:
        "El pendent passa de no exigit (103) a exigit (558): ara és un dret de cobrament.",
      concept: "Exigir: 558 a 103. Cobrar: 572 a 558.",
      wrong: [
        [
          entry([line(p, "572")], [line(p, "103")]),
          "Exigir no és cobrar: primer neix el dret (558).",
        ],
        [inverted(ok), "Està girat."],
        [
          entry([line(p, "558")], [line(p, "100")]),
          "El capital ja estava registrat: es rebaixa el 103.",
        ],
        [entry([line(p, "430")], [line(p, "103")]), "Els socis no són clients: és el 558."],
      ],
    };
  }),
  A("t7_aplicacio_resultat", 7, (r) => {
    const ben = amount(r, 20000, 200000, 1000);
    const legal = round2(ben * 0.1);
    const div = round2(ben * pick(r, [0.3, 0.4, 0.5]));
    const vol = ben - legal - div;
    const ok = entry([line(ben, "129")], [line(legal, "112"), line(div, "526"), line(vol, "113")]);
    return {
      context: `El benefici de l'exercici és de ${eur(ben)}. La junta acorda dotar el 10 % a reserva legal, repartir ${eur(div)} de dividends i la resta a reserves voluntàries.`,
      prompt: "Quin és l'assentament d'aplicació del resultat?",
      correct: ok,
      correctWhy: `Se salda el 129. Reserva legal ${eur(legal)} (112), dividend a pagar ${eur(div)} (526) i reserves voluntàries ${eur(vol)} (113).`,
      concept: "El 129 té saldo creditor si hi ha benefici: se salda al deure en aplicar-lo.",
      wrong: [
        [
          entry([line(ben, "129")], [line(legal, "112"), line(div, "557"), line(vol, "113")]),
          "El dividend acordat i pendent de pagar és un deute (526); el 557 és el dividend a compte.",
        ],
        [
          entry([line(legal, "112"), line(div, "526"), line(vol, "113")], [line(ben, "129")]),
          "Està girat.",
        ],
        [
          entry([line(ben, "129")], [line(div, "526"), line(ben - div, "113")]),
          "Cal dotar el 10 % a reserva legal.",
        ],
        [
          entry([line(ben, "129")], [line(legal, "112"), line(div, "572"), line(vol, "113")]),
          "L'acord no és el pagament: el dividend queda a pagar (526).",
        ],
      ],
    };
  }),
];

// ───────────── Tema 8 · Inversions financeres ─────────────

export const tema8: Template[] = [
  A("t8_dividend_cobrat", 8, (r) => {
    const brut = amount(r, 500, 8000);
    const ret = round2(brut * 0.19);
    const ok = entry([line(brut - ret, "572"), line(ret, "473")], [line(brut, "760")]);
    return {
      prompt: `Cobrem per banc un dividend brut de ${eur(brut)} d'unes accions que tenim, amb una retenció del 19 %.`,
      correct: ok,
      correctWhy: `Ingrés pel brut (760). Cobrem el net (${eur(brut - ret)}) i la retenció (${eur(ret)}) és un pagament a compte de l'impost (473).`,
      concept: "Les retencions que ens fan són un dret davant d'Hisenda (473).",
      wrong: [
        [
          entry([line(brut - ret, "572"), line(ret, "4751")], [line(brut, "760")]),
          "El 4751 és per a retencions que practiquem nosaltres (deute); aquí ens les fan (473).",
        ],
        [
          entry([line(brut - ret, "572")], [line(brut - ret, "760")]),
          "L'ingrés és pel brut; la retenció va al 473.",
        ],
        [
          entry([line(brut - ret, "572"), line(ret, "473")], [line(brut, "761")]),
          "El 761 és per a interessos de valors de deute; els dividends van al 760.",
        ],
        [
          entry([line(brut - ret, "572"), line(ret, "630")], [line(brut, "760")]),
          "La retenció no és despesa per impost: és un pagament a compte (473).",
        ],
      ],
    };
  }),
  A("t8_compra_accions", 8, (r) => {
    const n = amount(r, 100, 2000, 50);
    const preu = pick(r, [4, 5, 8, 10, 12.5]);
    const v = round2(n * preu);
    const ok = entry([line(v, "540")], [line(v, "572")]);
    return {
      prompt: `Comprem ${n} accions d'una societat cotitzada a ${eur(preu)} cadascuna, per banc, per vendre-les a curt termini.`,
      correct: ok,
      correctWhy: `Inversió financera a curt termini (540) per ${eur(v)}.`,
      concept: "Accions a curt termini: 540. A llarg termini: 250.",
      wrong: [
        [entry([line(v, "250")], [line(v, "572")]), "Són per vendre a curt termini: 540, no 250."],
        [
          entry([line(v, "541")], [line(v, "572")]),
          "El 541 és per a valors de deute (bons); les accions són instruments de patrimoni (540).",
        ],
        [inverted(ok), "Està girat."],
        [
          entry([line(v, "100")], [line(v, "572")]),
          "Comprem accions d'una altra empresa: no és el nostre capital.",
        ],
      ],
    };
  }),
  A("t8_fianca_constituida", 8, (r) => {
    const f = amount(r, 600, 6000, 300);
    const ok = entry([line(f, "260")], [line(f, "572")]);
    return {
      prompt: `Lloguem un local per a cinc anys i lliurem al propietari una fiança de ${eur(f)} per banc.`,
      correct: ok,
      correctWhy: "La fiança que lliurem ens la retornaran: és un dret a llarg termini (260).",
      concept: "Fiances constituïdes (260/565) són actiu; fiances rebudes (180/560) són passiu.",
      wrong: [
        [
          entry([line(f, "180")], [line(f, "572")]),
          "El 180 és per a fiances rebudes; aquí la lliurem nosaltres.",
        ],
        [
          entry([line(f, "621")], [line(f, "572")]),
          "La fiança no és despesa de lloguer: ens la retornaran.",
        ],
        [
          entry([line(f, "565")], [line(f, "572")]),
          "El contracte és de cinc anys: llarg termini (260).",
        ],
        [inverted(ok), "Està girat."],
      ],
    };
  }),
];

// ───────────── Tema 9 · Finançament aliè ─────────────

export const tema9: Template[] = [
  A("t9_prestec_rebut", 9, (r) => {
    const p = amount(r, 20000, 200000, 5000);
    const anys = pick(r, [4, 5, 10]);
    const ct = round2(p / anys);
    const ok = entry([line(p, "572")], [line(ct, "5200"), line(p - ct, "170")]);
    return {
      prompt: `El banc ens concedeix un préstec de ${eur(p)}, que es retornarà en ${anys} quotes anuals iguals de capital. L'import s'ingressa al compte.`,
      correct: ok,
      correctWhy: `La quota del primer any (${eur(ct)}) és curt termini (5200) i la resta (${eur(p - ct)}) llarg termini (170).`,
      concept: "Cal separar el que es retorna en 12 mesos (5200) del que es retorna després (170).",
      wrong: [
        [
          entry([line(p, "572")], [line(p, "170")]),
          "La part que es retorna el primer any és curt termini (5200).",
        ],
        [
          entry([line(p, "572")], [line(p, "5200")]),
          "Només la quota del primer any és curt termini.",
        ],
        [
          entry([line(p, "572")], [line(ct, "5200"), line(p - ct, "100")]),
          "Un préstec és un deute, no capital.",
        ],
        [inverted(ok), "Està girat."],
      ],
    };
  }),
  A("t9_pagament_quota", 9, (r) => {
    const cap = amount(r, 2000, 20000, 500);
    const int = round2(cap * pick(r, [0.04, 0.05, 0.06]));
    const ok = entry([line(cap, "5200"), line(int, "662")], [line(cap + int, "572")]);
    return {
      prompt: `Paguem per banc la quota anual del préstec: ${eur(cap)} de capital i ${eur(int)} d'interessos.`,
      correct: ok,
      correctWhy:
        "El capital rebaixa el deute a curt termini (5200) i els interessos són despesa financera (662).",
      concept: "Quota = capital (rebaixa el deute) + interessos (despesa, 662).",
      wrong: [
        [
          entry([line(cap + int, "5200")], [line(cap + int, "572")]),
          "Els interessos no rebaixen el deute: són despesa (662).",
        ],
        [
          entry([line(cap, "5200"), line(int, "626")], [line(cap + int, "572")]),
          "Els interessos van al 662, no a serveis bancaris.",
        ],
        [
          entry([line(cap + int, "662")], [line(cap + int, "572")]),
          "El capital retornat no és despesa: rebaixa el deute.",
        ],
        [
          entry([line(cap, "170"), line(int, "662")], [line(cap + int, "572")]),
          "La quota de l'any ja estava reclassificada a curt termini (5200).",
        ],
      ],
    };
  }),
  A("t9_reclassificacio", 9, (r) => {
    const q = amount(r, 2000, 30000, 500);
    const ok = entry([line(q, "170")], [line(q, "5200")]);
    return {
      prompt: `Al tancament, ${eur(q)} del préstec a llarg termini venceran durant l'exercici següent.`,
      correct: ok,
      correctWhy: "Es traspassa del llarg termini (170) al curt termini (5200).",
      concept: "Reclassificació al tancament: 170 a 5200 per la part que venç en 12 mesos.",
      wrong: [
        [inverted(ok), "Està girat: el deute passa de llarg a curt."],
        [entry([line(q, "170")], [line(q, "572")]), "Encara no es paga: només es reclassifica."],
        [entry([line(q, "662")], [line(q, "5200")]), "No és cap despesa."],
        [
          entry([line(q, "173")], [line(q, "523")]),
          "Aquests comptes són per a proveïdors d'immobilitzat, no per a préstecs bancaris.",
        ],
      ],
    };
  }),
];

// ───────────── Tema 10 · Tancament ─────────────

const DESPESES = [
  ["600", "Compres de mercaderies"],
  ["621", "Arrendaments"],
  ["640", "Sous i salaris"],
  ["642", "Seguretat Social a càrrec de l'empresa"],
  ["662", "Interessos de deutes"],
  ["681", "Amortització de l'immobilitzat material"],
] as const;
const INGRESSOS = [
  ["700", "Vendes de mercaderies"],
  ["752", "Ingressos per arrendaments"],
  ["760", "Ingressos de participacions"],
  ["769", "Altres ingressos financers"],
] as const;

export const tema10: Template[] = [
  A("t10_regularitzar_despeses", 10, (r) => {
    const [a, b] = [pick(r, DESPESES.slice(0, 3)), pick(r, DESPESES.slice(3))];
    const va = amount(r, 5000, 60000);
    const vb = amount(r, 1000, 20000);
    const ok = entry([line(va + vb, "129")], [line(va, a[0]), line(vb, b[0])]);
    return {
      context: `Al tancament, els saldos de despesa són: ${a[1]} (${a[0]}) ${eur(va)} i ${b[1]} (${b[0]}) ${eur(vb)}.`,
      prompt: "Quin és l'assentament de regularització d'aquestes despeses?",
      correct: ok,
      correctWhy: "Les despeses tenen saldo deutor: se salden a l'haver contra el 129 (al deure).",
      concept: "Regularització: despeses a l'haver i ingressos al deure, tot contra el 129.",
      wrong: [
        [inverted(ok), "Està girat: les despeses tenen saldo deutor i se salden a l'haver."],
        [
          entry([line(va + vb, "120")], [line(va, a[0]), line(vb, b[0])]),
          "Es regularitza contra el resultat de l'exercici (129), no el romanent.",
        ],
        [
          entry([line(va + vb, "129")], [line(va + vb, a[0])]),
          "Cada compte se salda pel seu propi saldo.",
        ],
        [
          entry([line(va + vb, "572")], [line(va, a[0]), line(vb, b[0])]),
          "La regularització no és un pagament: es fa contra el 129.",
        ],
      ],
    };
  }),
  A("t10_regularitzar_ingressos", 10, (r) => {
    const [a, b] = [pick(r, INGRESSOS.slice(0, 2)), pick(r, INGRESSOS.slice(2))];
    const va = amount(r, 10000, 90000);
    const vb = amount(r, 500, 10000);
    const ok = entry([line(va, a[0]), line(vb, b[0])], [line(va + vb, "129")]);
    return {
      context: `Al tancament, els saldos d'ingrés són: ${a[1]} (${a[0]}) ${eur(va)} i ${b[1]} (${b[0]}) ${eur(vb)}.`,
      prompt: "Quin és l'assentament de regularització d'aquests ingressos?",
      correct: ok,
      correctWhy:
        "Els ingressos tenen saldo creditor: se salden al deure contra el 129 (a l'haver).",
      concept: "Regularització: despeses a l'haver i ingressos al deure, tot contra el 129.",
      wrong: [
        [inverted(ok), "Està girat: els ingressos tenen saldo creditor i se salden al deure."],
        [
          entry([line(va, a[0]), line(vb, b[0])], [line(va + vb, "113")]),
          "Es regularitza contra el 129; les reserves es doten després, en aplicar el resultat.",
        ],
        [
          entry([line(va, a[0]), line(vb, b[0])], [line(va + vb, "430")]),
          "La regularització no afecta els clients.",
        ],
        [
          entry([line(va + vb, a[0])], [line(va + vb, "129")]),
          "Cada compte se salda pel seu propi saldo.",
        ],
      ],
    };
  }),
];
