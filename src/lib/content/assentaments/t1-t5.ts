import type { Template } from "@/lib/engine";
import { pick, round2 } from "@/lib/engine";
import { amount, entry, eur, inverted, iva, line, swapAccount } from "./helpers";

const A = (id: string, tema: number, generate: Template["generate"]): Template => ({
  id,
  tema,
  kind: "assentament",
  generate,
});

// ───────────── Tema 1 · Compres i vendes amb IVA ─────────────

export const tema1: Template[] = [
  A("t1_compra_credit", 1, (r) => {
    const b = amount(r, 1000, 20000);
    const q = iva(b);
    const ok = entry([line(b, "600"), line(q, "472")], [line(b + q, "400")]);
    return {
      prompt: `L'empresa compra mercaderies per ${eur(b)} més un 21 % d'IVA. Queda a deure l'import al proveïdor.`,
      correct: ok,
      correctWhy:
        "Compra al 600 per la base, IVA suportat al 472 i deute total amb el proveïdor al 400.",
      concept:
        "Les compres de mercaderies van al 600 (sistema especulatiu) i l'IVA suportat és un dret (472).",
      wrong: [
        [
          entry([line(b + q, "600")], [line(b + q, "400")]),
          "L'IVA suportat no és més cost de la compra: va al 472.",
        ],
        [
          swapAccount(ok, "600", "300"),
          "Durant l'exercici les compres no van al 300: es fa servir el 600.",
        ],
        [swapAccount(ok, "400", "572"), "Queda a deure: no es paga pel banc."],
        [swapAccount(ok, "472", "477"), "En una compra l'IVA és suportat (472), no repercutit."],
      ],
    };
  }),
  A("t1_venda_credit", 1, (r) => {
    const b = amount(r, 1000, 30000);
    const q = iva(b);
    const ok = entry([line(b + q, "430")], [line(b, "700"), line(q, "477")]);
    return {
      prompt: `L'empresa ven mercaderies per ${eur(b)} més un 21 % d'IVA. El client pagarà més endavant.`,
      correct: ok,
      correctWhy:
        "El client ens deu el total (430); la venda va al 700 per la base i l'IVA repercutit al 477.",
      concept: "L'IVA repercutit és un deute amb Hisenda (477), no forma part de l'ingrés.",
      wrong: [
        [entry([line(b + q, "430")], [line(b + q, "700")]), "L'IVA no és ingrés: va al 477."],
        [swapAccount(ok, "477", "472"), "En una venda l'IVA és repercutit (477), no suportat."],
        [inverted(ok), "Deure i haver estan girats: el client és un dret (deure)."],
        [
          swapAccount(ok, "430", "572"),
          "El client pagarà més endavant: no hi ha cobrament pel banc.",
        ],
      ],
    };
  }),
  A("t1_devolucio_vendes", 1, (r) => {
    const b = amount(r, 200, 3000);
    const q = iva(b);
    const ok = entry([line(b, "708"), line(q, "477")], [line(b + q, "430")]);
    return {
      prompt: `Un client ens retorna mercaderies defectuoses que li havíem venut a crèdit per ${eur(b)} més IVA.`,
      correct: ok,
      correctWhy:
        "La devolució de vendes va al 708, es rectifica l'IVA repercutit (477 al deure) i baixa el que ens deu el client.",
      concept: "Les devolucions de vendes tenen compte propi (708) i porten rectificació d'IVA.",
      wrong: [
        [
          entry([line(b, "700"), line(q, "477")], [line(b + q, "430")]),
          "No es carrega el 700: les devolucions tenen el seu compte (708).",
        ],
        [
          entry([line(b + q, "708")], [line(b + q, "430")]),
          "Cal rectificar l'IVA repercutit: no tot va al 708.",
        ],
        [inverted(ok), "Deure i haver estan girats: baixa el dret de cobrament (430 a l'haver)."],
        [
          swapAccount(ok, "708", "608"),
          "El 608 és per a devolucions de compres; aquí és una venda.",
        ],
      ],
    };
  }),
  A("t1_descompte_pp_compres", 1, (r) => {
    const b = amount(r, 2000, 20000);
    const pct = pick(r, [0.02, 0.03, 0.05]);
    const d = round2(b * pct);
    const q = iva(d);
    const ok = entry([line(d + q, "400")], [line(d, "606"), line(q, "472")]);
    return {
      prompt: `El proveïdor ens concedeix un descompte del ${pct * 100} % per pagament ràpid, fora de factura, sobre una compra de ${eur(b)} que encara li devem.`,
      correct: ok,
      correctWhy: `Descompte = ${eur(d)} al 606; es rectifica l'IVA suportat (472 a l'haver) i baixa el deute amb el proveïdor.`,
      concept:
        "Els descomptes per pagament ràpid fora de factura van al 606 (compres) o 706 (vendes) i rectifiquen l'IVA.",
      wrong: [
        [
          entry([line(d + q, "400")], [line(d, "769"), line(q, "472")]),
          "No és un ingrés financer: rebaixa les compres (606).",
        ],
        [entry([line(d, "400")], [line(d, "606")]), "Cal rectificar també l'IVA suportat."],
        [swapAccount(ok, "606", "706"), "El 706 és per a descomptes sobre vendes."],
        [
          inverted(ok),
          "Deure i haver girats: el deute amb el proveïdor disminueix (400 al deure).",
        ],
      ],
    };
  }),
  A("t1_rapel_vendes", 1, (r) => {
    const b = amount(r, 500, 5000);
    const q = iva(b);
    const ok = entry([line(b, "709"), line(q, "477")], [line(b + q, "430")]);
    return {
      prompt: `Concedim a un client un ràpel de ${eur(b)} més IVA per haver superat un volum de compres. Li rebaixem el que ens deu.`,
      correct: ok,
      correctWhy:
        "El ràpel sobre vendes va al 709, es rectifica l'IVA repercutit i baixa el saldo del client.",
      concept: "Els ràpels per volum: 609 en compres i 709 en vendes.",
      wrong: [
        [
          swapAccount(ok, "709", "609"),
          "El 609 és per a ràpels de compres; aquí el concedim nosaltres.",
        ],
        [swapAccount(ok, "709", "627"), "No és publicitat: és un ràpel sobre vendes (709)."],
        [
          entry([line(b + q, "709")], [line(b + q, "430")]),
          "Cal rectificar l'IVA repercutit (477).",
        ],
        [inverted(ok), "Deure i haver girats."],
      ],
    };
  }),
  A("t1_bestreta_client", 1, (r) => {
    const b = amount(r, 500, 5000);
    const q = iva(b);
    const ok = entry([line(b + q, "572")], [line(b, "438"), line(q, "477")]);
    return {
      prompt: `Un client ens fa una bestreta de ${eur(b)} més IVA per transferència a compte d'una comanda futura.`,
      correct: ok,
      correctWhy:
        "La bestreta rebuda és un deute (438): devem la mercaderia. La bestreta meritja IVA repercutit.",
      concept: "Bestretes de clients (438) és passiu; bestretes a proveïdors (407) és actiu.",
      wrong: [
        [swapAccount(ok, "438", "700"), "Encara no hi ha venda: és una bestreta (438)."],
        [
          swapAccount(ok, "438", "407"),
          "El 407 és per a bestretes que fem nosaltres als proveïdors.",
        ],
        [
          entry([line(b + q, "572")], [line(b + q, "438")]),
          "La bestreta també porta IVA repercutit.",
        ],
        [swapAccount(ok, "438", "430"), "No és un cobrament de client: és una bestreta (438)."],
      ],
    };
  }),
];

// ───────────── Tema 2 · Existències ─────────────

export const tema2: Template[] = [
  A("t2_baixa_ei", 2, (r) => {
    const ei = amount(r, 2000, 30000);
    const ok = entry([line(ei, "610")], [line(ei, "300")]);
    return {
      context: `Al tancament, el saldo inicial de mercaderies és de ${eur(ei)}.`,
      prompt: "Quin és l'assentament per donar de baixa les existències inicials?",
      correct: ok,
      correctWhy:
        "Les existències inicials surten del 300 contra la variació d'existències (610 al deure).",
      concept: "Tancament: baixa EI (610 a 300) i alta EF (300 a 610).",
      wrong: [
        [
          inverted(ok),
          "Aquest és l'assentament d'alta de les existències finals, no de baixa de les inicials.",
        ],
        [entry([line(ei, "600")], [line(ei, "300")]), "No és una compra: es fa contra el 610."],
        [
          entry([line(ei, "129")], [line(ei, "300")]),
          "Les existències no es regularitzen directament contra resultats.",
        ],
        [
          entry([line(ei, "610")], [line(ei, "600")]),
          "El 300 és el compte d'existències que cal saldar.",
        ],
      ],
    };
  }),
  A("t2_alta_ef", 2, (r) => {
    const ef = amount(r, 2000, 30000);
    const ok = entry([line(ef, "300")], [line(ef, "610")]);
    return {
      context: `L'inventari final de mercaderies val ${eur(ef)}.`,
      prompt: "Quin és l'assentament per registrar les existències finals?",
      correct: ok,
      correctWhy:
        "Les existències finals entren al 300 contra la variació d'existències (610 a l'haver).",
      concept: "Tancament: baixa EI (610 a 300) i alta EF (300 a 610).",
      wrong: [
        [inverted(ok), "Aquest és l'assentament de baixa de les existències inicials."],
        [
          entry([line(ef, "300")], [line(ef, "600")]),
          "No es rebaixen les compres: es fa contra el 610.",
        ],
        [entry([line(ef, "300")], [line(ef, "700")]), "Les existències finals no són una venda."],
        [
          entry([line(ef, "300")], [line(ef, "129")]),
          "Primer va a la variació d'existències (610).",
        ],
      ],
    };
  }),
  A("t2_deteriorament", 2, (r) => {
    const cost = amount(r, 5000, 30000);
    const vnr = cost - amount(r, 500, Math.min(4000, cost - 500));
    const d = cost - vnr;
    const ok = entry([line(d, "693")], [line(d, "390")]);
    return {
      context: `Les mercaderies en estoc costen ${eur(cost)} i el seu valor net realitzable és de ${eur(vnr)}.`,
      prompt: "Quin és l'assentament de deteriorament al tancament?",
      correct: ok,
      correctWhy: `Deteriorament = ${eur(cost)} − ${eur(vnr)} = ${eur(d)}: despesa al 693 i correcció de valor al 390.`,
      concept:
        "Si el valor net realitzable és inferior al cost, es dota un deteriorament (693 a 390).",
      wrong: [
        [
          entry([line(d, "693")], [line(d, "300")]),
          "No es rebaixa el 300 directament: es fa servir el corrector 390.",
        ],
        [
          entry([line(vnr, "693")], [line(vnr, "390")]),
          "L'import és la diferència entre cost i valor net realitzable.",
        ],
        [inverted(ok), "Aquest seria la reversió (390 a 793), i amb el compte equivocat."],
        [
          entry([line(d, "390")], [line(d, "793")]),
          "Això és una reversió; aquí el valor ha baixat.",
        ],
      ],
    };
  }),
];

// ───────────── Tema 3 · IVA i impost sobre societats ─────────────

export const tema3: Template[] = [
  A("t3_liquidacio_iva_ingressar", 3, (r) => {
    const sup = amount(r, 2000, 15000);
    const rep = sup + amount(r, 500, 8000);
    const dif = rep - sup;
    const ok = entry([line(rep, "477")], [line(sup, "472"), line(dif, "4750")]);
    return {
      context: `Al final del trimestre, l'IVA repercutit és de ${eur(rep)} i l'IVA suportat de ${eur(sup)}.`,
      prompt: "Quin és l'assentament de liquidació de l'IVA?",
      correct: ok,
      correctWhy: `Es salden 477 i 472; la diferència (${eur(dif)}) és un deute amb Hisenda (4750).`,
      concept:
        "Repercutit > suportat: a ingressar (4750). Suportat > repercutit: a compensar o retornar (4700).",
      wrong: [
        [
          entry([line(rep, "477")], [line(sup, "472"), line(dif, "4700")]),
          "Si surt a ingressar és un deute: 4750, no 4700.",
        ],
        [
          entry([line(sup, "472"), line(dif, "4700")], [line(rep, "477")]),
          "Està girat: el 477 té saldo creditor i se salda al deure.",
        ],
        [
          entry([line(rep, "477")], [line(sup, "472"), line(dif, "572")]),
          "La liquidació no és el pagament: primer es reconeix el deute (4750).",
        ],
        [
          entry([line(rep, "477")], [line(sup, "472"), line(dif, "4752")]),
          "El 4752 és per a l'impost sobre societats, no per a l'IVA.",
        ],
      ],
    };
  }),
  A("t3_liquidacio_iva_compensar", 3, (r) => {
    const rep = amount(r, 2000, 15000);
    const sup = rep + amount(r, 500, 6000);
    const dif = sup - rep;
    const ok = entry([line(rep, "477"), line(dif, "4700")], [line(sup, "472")]);
    return {
      context: `Al final del trimestre, l'IVA repercutit és de ${eur(rep)} i l'IVA suportat de ${eur(sup)}.`,
      prompt: "Quin és l'assentament de liquidació de l'IVA?",
      correct: ok,
      correctWhy: `Suportat > repercutit: la diferència (${eur(dif)}) és un dret davant d'Hisenda (4700).`,
      concept:
        "Repercutit > suportat: a ingressar (4750). Suportat > repercutit: a compensar o retornar (4700).",
      wrong: [
        [
          entry([line(rep, "477"), line(dif, "4750")], [line(sup, "472")]),
          "Si surt a compensar és un dret: 4700, no 4750.",
        ],
        [
          entry([line(sup, "472")], [line(rep, "477"), line(dif, "4700")]),
          "Està girat: el 472 té saldo deutor i se salda a l'haver.",
        ],
        [
          entry([line(rep, "477"), line(dif, "572")], [line(sup, "472")]),
          "No hi ha cobrament: queda a compensar (4700).",
        ],
        [
          entry([line(rep, "477"), line(dif, "630")], [line(sup, "472")]),
          "L'IVA no és una despesa: la diferència és un dret (4700).",
        ],
      ],
    };
  }),
  A("t3_impost_societats", 3, (r) => {
    const bai = amount(r, 10000, 120000, 1000);
    const is = round2(bai * 0.25);
    const ret = Math.min(amount(r, 500, 5000), round2(is - 100));
    const ok = entry([line(is, "630")], [line(ret, "473"), line(is - ret, "4752")]);
    return {
      context: `El resultat abans d'impostos és de ${eur(bai)} i el tipus és del 25 %. Durant l'any s'han suportat retencions i pagaments a compte per ${eur(ret)}.`,
      prompt: "Quin és l'assentament de l'impost sobre societats?",
      correct: ok,
      correctWhy: `Impost = ${eur(bai)} × 25 % = ${eur(is)} (630). Es descompten les retencions (473) i la resta és a pagar (4752).`,
      concept:
        "Despesa per impost al 630; les retencions ja pagades (473) rebaixen la quota a ingressar (4752).",
      wrong: [
        [
          entry([line(is, "630")], [line(is, "4752")]),
          "Cal descomptar les retencions i pagaments a compte (473).",
        ],
        [
          entry([line(is, "630")], [line(ret, "473"), line(is - ret, "4750")]),
          "El 4750 és per a l'IVA; l'impost sobre societats va al 4752.",
        ],
        [
          entry([line(is, "4752")], [line(ret, "473"), line(is - ret, "630")]),
          "Està girat: l'impost és una despesa (630 al deure).",
        ],
        [
          entry([line(is, "631")], [line(ret, "473"), line(is - ret, "4752")]),
          "El 631 és per a altres tributs; l'impost sobre beneficis és el 630.",
        ],
      ],
    };
  }),
];

// ───────────── Tema 4 · Clients, efectes i factoring ─────────────

export const tema4: Template[] = [
  A("t4_client_dubtos", 4, (r) => {
    const s = amount(r, 1000, 10000);
    const ok = entry([line(s, "436")], [line(s, "430")]);
    return {
      prompt: `Un client que ens deu ${eur(s)} ha entrat en concurs de creditors i és dubtós que pagui.`,
      correct: ok,
      correctWhy: "Es reclassifica el saldo del 430 al 436 (clients de dubtós cobrament).",
      concept: "Primer es reclassifica (436 a 430); el deteriorament es dota a part (694 a 490).",
      wrong: [
        [
          entry([line(s, "650")], [line(s, "430")]),
          "Encara no és incobrable definitiu: només és dubtós.",
        ],
        [
          entry([line(s, "694")], [line(s, "430")]),
          "El deteriorament no es dota contra el 430: va contra el 490.",
        ],
        [inverted(ok), "Està girat: el client passa a ser dubtós (436 al deure)."],
        [entry([line(s, "436")], [line(s, "490")]), "La reclassificació es fa des del 430."],
      ],
    };
  }),
  A("t4_deteriorament_clients", 4, (r) => {
    const s = amount(r, 1000, 10000);
    const ok = entry([line(s, "694")], [line(s, "490")]);
    return {
      context: `Al tancament hi ha clients de dubtós cobrament per ${eur(s)}.`,
      prompt: "Quin és l'assentament de deteriorament de crèdits comercials?",
      correct: ok,
      correctWhy: "Despesa per deteriorament al 694 contra el corrector 490.",
      concept: "Deteriorament de clients: 694 a 490. Si després cobrem, es reverteix (490 a 794).",
      wrong: [
        [
          entry([line(s, "694")], [line(s, "436")]),
          "No es rebaixa el client directament: es fa servir el corrector 490.",
        ],
        [
          entry([line(s, "650")], [line(s, "490")]),
          "El 650 és per a pèrdues definitives; aquí és un deteriorament.",
        ],
        [entry([line(s, "490")], [line(s, "794")]), "Això és una reversió del deteriorament."],
        [inverted(ok), "Està girat."],
      ],
    };
  }),
  A("t4_incobrable", 4, (r) => {
    const s = amount(r, 1000, 10000);
    const ok = entry([line(s, "650")], [line(s, "436")]);
    return {
      prompt: `El client dubtós que ens devia ${eur(s)} es declara insolvent definitivament. No havíem dotat cap deteriorament.`,
      correct: ok,
      correctWhy: "Pèrdua definitiva al 650 i baixa del client dubtós (436).",
      concept:
        "Incobrable definitiu: 650 a 436 (i, si hi havia deteriorament, es reverteix: 490 a 794).",
      wrong: [
        [
          entry([line(s, "694")], [line(s, "436")]),
          "No és un deteriorament: la pèrdua ja és definitiva (650).",
        ],
        [
          entry([line(s, "650")], [line(s, "430")]),
          "El client ja estava classificat com a dubtós (436).",
        ],
        [
          entry([line(s, "678")], [line(s, "436")]),
          "Les pèrdues de crèdits comercials tenen compte propi (650).",
        ],
        [inverted(ok), "Està girat."],
      ],
    };
  }),
  A("t4_gir_efecte", 4, (r) => {
    const s = amount(r, 1000, 15000);
    const ok = entry([line(s, "4310")], [line(s, "430")]);
    return {
      prompt: `Girem una lletra de canvi a un client per ${eur(s)}, que l'accepta. La guardem en cartera.`,
      correct: ok,
      correctWhy: "El crèdit passa de client normal (430) a efecte en cartera (4310).",
      concept:
        "Efectes: cartera (4310), descomptats (4311), en gestió de cobrament (4312), impagats (4315).",
      wrong: [
        [entry([line(s, "4311")], [line(s, "430")]), "L'efecte està en cartera, no descomptat."],
        [inverted(ok), "Està girat."],
        [
          entry([line(s, "4310")], [line(s, "700")]),
          "La venda ja estava registrada: només canvia la forma del crèdit.",
        ],
        [entry([line(s, "572")], [line(s, "430")]), "Encara no hem cobrat."],
      ],
    };
  }),
  A("t4_descompte_efecte", 4, (r) => {
    const n = amount(r, 2000, 20000);
    const int = round2(n * pick(r, [0.01, 0.015, 0.02]));
    const com = pick(r, [20, 30, 45, 60]);
    const ok = entry(
      [line(n - int - com, "572"), line(int, "665"), line(com, "626")],
      [line(n, "5208")],
    );
    return {
      prompt: `Portem a descomptar al banc una lletra de ${eur(n)}. El banc cobra ${eur(int)} d'interessos i ${eur(com)} de comissió, i ens abona la resta.`,
      correct: ok,
      correctWhy:
        "Rebem el líquid al 572; els interessos van al 665 i la comissió al 626. Fins al venciment devem el nominal al banc (5208).",
      concept:
        "En descomptar, l'efecte passa a 4311 (4311 a 4310) i es reconeix el deute amb el banc (5208).",
      wrong: [
        [
          entry([line(n - int - com, "572"), line(int + com, "665")], [line(n, "5208")]),
          "La comissió és un servei bancari (626), no un interès.",
        ],
        [
          entry(
            [line(n - int - com, "572"), line(int, "665"), line(com, "626")],
            [line(n, "4310")],
          ),
          "En el descompte no es dona de baixa l'efecte: neix un deute amb el banc (5208).",
        ],
        [
          entry([line(n, "572")], [line(n, "5208")]),
          "El banc no abona el nominal sencer: cal restar interessos i comissió.",
        ],
        [
          entry(
            [line(n - int - com, "572"), line(int, "662"), line(com, "626")],
            [line(n, "5208")],
          ),
          "Els interessos de descompte d'efectes tenen compte propi (665).",
        ],
      ],
    };
  }),
];

// ───────────── Tema 5 · Nòmines i periodificacions ─────────────

export const tema5: Template[] = [
  A("t5_nomina", 5, (r) => {
    const brut = amount(r, 2000, 6000);
    const irpf = round2(brut * pick(r, [0.12, 0.15, 0.18]));
    const sst = round2(brut * 0.065);
    const sse = round2(brut * 0.3);
    const net = round2(brut - irpf - sst);
    const ok = entry(
      [line(brut, "640"), line(sse, "642")],
      [line(irpf, "4751"), line(sst + sse, "476"), line(net, "572")],
    );
    return {
      prompt: `Paguem per banc la nòmina: sou brut ${eur(brut)}, retenció d'IRPF ${eur(irpf)}, Seguretat Social del treballador ${eur(sst)} i a càrrec de l'empresa ${eur(sse)}.`,
      correct: ok,
      correctWhy: `Sous al 640 i SS de l'empresa al 642. L'IRPF retingut (4751) i tota la SS (${eur(sst + sse)}) es deuen; el treballador cobra el net (${eur(net)}).`,
      concept: "Net = brut − IRPF − SS del treballador. La SS de l'empresa és despesa (642).",
      wrong: [
        [
          entry(
            [line(brut, "640"), line(sse, "642")],
            [line(irpf, "473"), line(sst + sse, "476"), line(net, "572")],
          ),
          "L'IRPF retingut és un deute amb Hisenda (4751), no un dret (473).",
        ],
        [
          entry([line(brut, "640")], [line(irpf, "4751"), line(sst, "476"), line(net, "572")]),
          "Falta la Seguretat Social a càrrec de l'empresa (642 i 476).",
        ],
        [
          entry(
            [line(brut + sse, "640")],
            [line(irpf, "4751"), line(sst + sse, "476"), line(net, "572")],
          ),
          "La SS de l'empresa té compte propi (642).",
        ],
        [
          entry(
            [line(brut, "640"), line(sse, "642")],
            [line(irpf, "4751"), line(sse, "476"), line(net + sst, "572")],
          ),
          "La SS del treballador també es descompta del net i es deu (476).",
        ],
      ],
    };
  }),
  A("t5_despesa_anticipada", 5, (r) => {
    const mesos = pick(r, [2, 3, 4, 6, 9]);
    const anual = amount(r, 1200, 6000, 120);
    const ant = round2((anual / 12) * mesos);
    const ok = entry([line(ant, "480")], [line(ant, "625")]);
    return {
      context: `L'empresa va pagar ${eur(anual)} d'una assegurança anual, dels quals ${mesos} mesos corresponen a l'exercici següent.`,
      prompt: "Quin és l'ajust de periodificació al tancament?",
      correct: ok,
      correctWhy: `La part de l'any vinent (${eur(anual)} × ${mesos}/12 = ${eur(ant)}) surt de la despesa (625) i queda com a despesa anticipada (480).`,
      concept: "Despeses pagades per avançat: 480 a despesa. A l'exercici següent es reverteix.",
      wrong: [
        [inverted(ok), "Aquest és l'assentament de reversió a l'exercici següent."],
        [entry([line(ant, "485")], [line(ant, "625")]), "El 485 és per a ingressos anticipats."],
        [
          entry([line(anual, "480")], [line(anual, "625")]),
          "Només es periodifica la part de l'exercici següent.",
        ],
        [
          entry([line(ant, "480")], [line(ant, "572")]),
          "El pagament ja estava fet: l'ajust es fa contra la despesa (625).",
        ],
      ],
    };
  }),
  A("t5_ingres_anticipat", 5, (r) => {
    const mesos = pick(r, [1, 2, 3, 6]);
    const mensual = amount(r, 300, 2000, 50);
    const ant = mensual * mesos;
    const ok = entry([line(ant, "752")], [line(ant, "485")]);
    return {
      context: `Al desembre hem cobrat per avançat ${mesos} mesos de lloguer de l'exercici següent, a ${eur(mensual)} al mes, i els vam registrar com a ingrés.`,
      prompt: "Quin és l'ajust de periodificació al tancament?",
      correct: ok,
      correctWhy: `L'ingrés de l'any vinent (${eur(ant)}) surt del 752 i queda com a ingrés anticipat (485), que és un passiu.`,
      concept: "Ingressos cobrats per avançat: ingrés a 485. A l'exercici següent es reverteix.",
      wrong: [
        [inverted(ok), "Està girat: cal treure l'ingrés (752 al deure)."],
        [entry([line(ant, "752")], [line(ant, "480")]), "El 480 és per a despeses anticipades."],
        [
          entry([line(ant, "752")], [line(ant, "438")]),
          "No és una bestreta de client: és un ingrés anticipat (485).",
        ],
        [
          entry([line(ant, "572")], [line(ant, "485")]),
          "El cobrament ja estava registrat: l'ajust es fa contra l'ingrés (752).",
        ],
      ],
    };
  }),
];
