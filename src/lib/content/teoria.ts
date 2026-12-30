import { type Entry, entry, line } from "@/lib/engine";

export interface TheoryExample {
  title: string;
  entry: Entry;
}

export interface TheorySection {
  slug: string;
  title: string;
  /** Tema d'assentaments relacionat (per enllaçar amb Estudi), si n'hi ha. */
  tema?: number;
  summary: string;
  points: string[];
  examples?: TheoryExample[];
  traps?: string[];
  table?: { head: string[]; rows: string[][] };
}

const BASE: readonly TheorySection[] = [
  {
    slug: "classificacio",
    title: "Com classificar un compte",
    summary:
      "Tres preguntes resolen gairebé tots els comptes: va al balanç o a la PyG? És un dret o una obligació? És dels socis o de tercers?",
    points: [
      "1. Va a la PyG (grups 6 i 7)? El grup 6 és despesa (G) i el grup 7 és ingrés (I), sense excepcions.",
      "2. Si va al balanç: és un bé o un dret de l'empresa? Aleshores és actiu (A).",
      "3. És una obligació amb tercers (un deute)? És passiu (P).",
      "4. Són recursos propis (aportacions dels socis, reserves, resultat)? És patrimoni net (PN).",
      "Els comptes correctors resten dins de la seva massa: amortitzacions acumulades i deterioraments (28, 29, 39, 49, 59) són actiu en negatiu; accions pròpies, socis per desemborsaments no exigits, resultats negatius i dividend a compte són PN en negatiu.",
    ],
    table: {
      head: ["Compte", "És", "Per què"],
      rows: [
        ["472 IVA suportat", "A", "Dret davant d'Hisenda, no despesa"],
        ["477 IVA repercutit", "P", "Deute amb Hisenda, no ingrés"],
        ["407 Bestretes a proveïdors", "A", "Hem pagat per avançat: ens deuen la mercaderia"],
        ["438 Bestretes de clients", "P", "Ens han pagat per avançat: devem la mercaderia"],
        ["480 Despeses anticipades", "A", "Pagat ara, correspon a l'any vinent"],
        ["485 Ingressos anticipats", "P", "Cobrat ara, correspon a l'any vinent"],
        ["129 Resultat de l'exercici", "PN", "Va al balanç, encara que surti de la PyG"],
        ["130 Subvencions de capital", "PN", "Pendent d'imputar a resultats"],
        ["558 Socis per desemborsaments exigits", "A", "Capital ja demanat: dret de cobrament"],
        ["103 Socis per desemborsaments no exigits", "PN (−)", "Capital encara no demanat"],
        ["281 Amortització acumulada", "A (−)", "Resta del valor de l'immobilitzat"],
        ["606 / 706 Descomptes per pagament ràpid", "G (−) / I (−)", "Rebaixen compres / vendes"],
      ],
    },
    traps: [
      "Que un compte tingui saldo creditor no el fa passiu: l'amortització acumulada (281) és actiu en negatiu.",
      "Els «proveïdors d'immobilitzat» (173, 523) són passiu, però no van al 400.",
    ],
  },
  {
    slug: "compres-vendes",
    title: "Compres i vendes amb IVA",
    tema: 1,
    summary:
      "Sistema especulatiu: les compres van al 600 i les vendes al 700 durant l'exercici; el 300 només es toca al tancament. L'IVA sempre va a part.",
    points: [
      "IVA suportat (472) en compres: és un dret. IVA repercutit (477) en vendes: és un deute.",
      "Tot el que passa després de la factura té el seu compte i porta rectificació d'IVA: devolucions (608 compres / 708 vendes), descomptes per pagament ràpid fora de factura (606 / 706) i ràpels per volum (609 / 709).",
      "Bestretes: si paguem per avançat, 407 (actiu); si ens paguen per avançat, 438 (passiu). Les bestretes meriten IVA.",
    ],
    examples: [
      {
        title: "Compra de 10.000 € + 21 % IVA a crèdit",
        entry: entry([line(10000, "600"), line(2100, "472")], [line(12100, "400")]),
      },
      {
        title: "Venda de 20.000 € + 21 % IVA a crèdit",
        entry: entry([line(24200, "430")], [line(20000, "700"), line(4200, "477")]),
      },
      {
        title: "Devolució d'una venda de 1.000 € + IVA",
        entry: entry([line(1000, "708"), line(210, "477")], [line(1210, "430")]),
      },
    ],
    traps: [
      "L'IVA deduïble mai forma part del cost de la compra.",
      "Un descompte per pagament ràpid no és un ingrés financer: rebaixa les compres (606).",
    ],
  },
  {
    slug: "existencies",
    title: "Existències",
    tema: 2,
    summary:
      "Al tancament es dona de baixa l'existència inicial i s'incorpora la final, sempre contra la variació d'existències (610).",
    points: [
      "Baixa de les existències inicials: 610 a 300.",
      "Alta de les existències finals: 300 a 610.",
      "Si el valor net realitzable és inferior al cost, deteriorament: 693 a 390. Si es recupera, reversió: 390 a 793.",
      "Saldo deutor del 610 (EI > EF): més despesa. Saldo creditor (EF > EI): menys despesa.",
    ],
    examples: [
      {
        title: "Baixa d'existències inicials de 8.000 €",
        entry: entry([line(8000, "610")], [line(8000, "300")]),
      },
      {
        title: "Alta d'existències finals de 9.500 €",
        entry: entry([line(9500, "300")], [line(9500, "610")]),
      },
      { title: "Deteriorament de 1.200 €", entry: entry([line(1200, "693")], [line(1200, "390")]) },
    ],
  },
  {
    slug: "iva-is",
    title: "IVA i impost sobre societats",
    tema: 3,
    summary:
      "La liquidació d'IVA salda el 477 i el 472; la diferència és un deute (4750) o un dret (4700). L'impost sobre beneficis és despesa (630).",
    points: [
      "Repercutit > suportat: a ingressar, 4750 a l'haver.",
      "Suportat > repercutit: a compensar o retornar, 4700 al deure.",
      "Impost sobre societats = resultat abans d'impostos × tipus. Les retencions i pagaments a compte (473) rebaixen la quota a pagar (4752).",
    ],
    examples: [
      {
        title: "IVA repercutit 9.000 €, suportat 6.500 €",
        entry: entry([line(9000, "477")], [line(6500, "472"), line(2500, "4750")]),
      },
      {
        title: "Impost de 5.000 € amb 1.200 € de retencions",
        entry: entry([line(5000, "630")], [line(1200, "473"), line(3800, "4752")]),
      },
    ],
    traps: [
      "La liquidació no és el pagament: primer es reconeix el deute (4750) i després es paga (4750 a 572).",
    ],
  },
  {
    slug: "clients",
    title: "Clients, efectes i factoring",
    tema: 4,
    summary:
      "Un client dubtós es reclassifica (436) i es deteriora (694 a 490); si és incobrable definitiu, es dona de baixa amb pèrdua (650).",
    points: [
      "Dubtós cobrament: 436 a 430.",
      "Deteriorament: 694 a 490. Si després cobrem, reversió: 490 a 794.",
      "Incobrable definitiu sense deteriorament previ: 650 a 436.",
      "Efectes: en cartera (4310), descomptats (4311), en gestió de cobrament (4312), impagats (4315). Al descompte neix un deute amb el banc (5208) i els interessos van al 665.",
    ],
    examples: [
      {
        title: "Descompte d'un efecte de 5.000 € (interessos 75 €, comissió 25 €)",
        entry: entry([line(4900, "572"), line(75, "665"), line(25, "626")], [line(5000, "5208")]),
      },
      {
        title: "Client de 3.000 € passa a dubtós",
        entry: entry([line(3000, "436")], [line(3000, "430")]),
      },
    ],
  },
  {
    slug: "nomines",
    title: "Nòmines i periodificacions",
    tema: 5,
    summary:
      "El sou brut és despesa (640) i la Seguretat Social de l'empresa també (642). L'IRPF retingut (4751) i tota la Seguretat Social (476) es deuen.",
    points: [
      "Net a pagar = brut − IRPF − Seguretat Social del treballador.",
      "Periodificació al tancament: el que s'ha pagat i correspon a l'any vinent passa a 480; el que s'ha cobrat i correspon a l'any vinent passa a 485.",
    ],
    examples: [
      {
        title: "Nòmina: brut 3.000, IRPF 450, SS treballador 195, SS empresa 900",
        entry: entry(
          [line(3000, "640"), line(900, "642")],
          [line(450, "4751"), line(1095, "476"), line(2355, "572")],
        ),
      },
      {
        title: "Assegurança pagada: 600 € corresponen a l'any vinent",
        entry: entry([line(600, "480")], [line(600, "625")]),
      },
    ],
    traps: [
      "Les retencions que practiquem són un deute (4751); les que ens fan a nosaltres són un dret (473).",
    ],
  },
  {
    slug: "immobilitzat",
    title: "Immobilitzat",
    tema: 6,
    summary:
      "L'immobilitzat entra pel seu cost (sense IVA deduïble), s'amortitza cada any i, en vendre'l, es dona de baixa el cost i l'amortització acumulada.",
    points: [
      "Deutes per comprar immobilitzat: 523 (curt termini) o 173 (llarg termini), mai el 400.",
      "Amortització lineal = (cost − valor residual) / vida útil: 681 a 281 (material) o 680 a 280 (intangible).",
      "Deteriorament: 691 a 291. Reversió: 291 a 791.",
      "Venda: preu − valor comptable = benefici (771) o pèrdua (671). Valor comptable = cost − amortització acumulada.",
      "El terreny no s'amortitza.",
    ],
    examples: [
      {
        title: "Amortització anual de 4.000 €",
        entry: entry([line(4000, "681")], [line(4000, "281")]),
      },
      {
        title: "Venda per 12.000 € + IVA d'una màquina de 20.000 € amb 10.000 € amortitzats",
        entry: entry(
          [line(14520, "572"), line(10000, "281")],
          [line(20000, "213"), line(2520, "477"), line(2000, "771")],
        ),
      },
    ],
  },
  {
    slug: "patrimoni-net",
    title: "Patrimoni net",
    tema: 7,
    summary:
      "El capital es registra pel total subscrit; el que no s'ha desemborsat és 103 (no exigit, PN en negatiu) o 558 (exigit, actiu).",
    points: [
      "Constitució: 572 i 103 a 100.",
      "Exigir el pendent: 558 a 103. Cobrar-lo: 572 a 558.",
      "Aplicació del resultat: se salda el 129 contra reserva legal (112), dividend a pagar (526) i reserves voluntàries (113). La reserva legal es dota amb el 10 % del benefici fins que arriba al 20 % del capital.",
    ],
    examples: [
      {
        title: "Capital de 100.000 €, desemborsat el 50 %",
        entry: entry([line(50000, "572"), line(50000, "103")], [line(100000, "100")]),
      },
      {
        title: "Aplicació d'un benefici de 40.000 €",
        entry: entry(
          [line(40000, "129")],
          [line(4000, "112"), line(16000, "526"), line(20000, "113")],
        ),
      },
    ],
  },
  {
    slug: "inversions",
    title: "Inversions financeres",
    tema: 8,
    summary:
      "Accions a curt termini (540) o llarg termini (250); valors de deute (541/251). Els dividends són ingrés (760) i la retenció que ens fan és un dret (473).",
    points: [
      "Dividend cobrat: 572 pel net i 473 per la retenció, a 760 pel brut.",
      "Fiances que lliurem: 260 (l/t) o 565 (c/t), actiu. Fiances que rebem: 180 o 560, passiu.",
    ],
    examples: [
      {
        title: "Dividend brut de 1.000 € amb retenció del 19 %",
        entry: entry([line(810, "572"), line(190, "473")], [line(1000, "760")]),
      },
    ],
  },
  {
    slug: "financament",
    title: "Finançament aliè",
    tema: 9,
    summary:
      "Un préstec es separa entre el que es retorna en 12 mesos (5200) i la resta (170). Els interessos són despesa (662).",
    points: [
      "Al tancament, la part del llarg termini que venç l'any següent es reclassifica: 170 a 5200.",
      "Quota pagada: el capital rebaixa el 5200 i els interessos van al 662.",
    ],
    examples: [
      {
        title: "Préstec de 50.000 € a retornar en 5 anys",
        entry: entry([line(50000, "572")], [line(10000, "5200"), line(40000, "170")]),
      },
      {
        title: "Quota: 10.000 € de capital i 2.500 € d'interessos",
        entry: entry([line(10000, "5200"), line(2500, "662")], [line(12500, "572")]),
      },
    ],
  },
  {
    slug: "tancament",
    title: "Tancament, PyG i balanç",
    tema: 10,
    summary:
      "Regularitzar és saldar tots els comptes dels grups 6 i 7 contra el 129. El saldo del 129 és el resultat, que va al patrimoni net del balanç.",
    points: [
      "Despeses (saldo deutor): se salden a l'haver contra el 129 al deure. Ingressos (saldo creditor): al deure contra el 129 a l'haver.",
      "Resultat = ingressos − despeses (amb els correctors restant: 606, 608, 609, 706, 708, 709).",
      "Actiu no corrent: grup 2 net d'amortitzacions i deterioraments. Actiu corrent: existències, deutors, inversions a c/t, periodificacions (480) i tresoreria.",
      "Patrimoni net: capital, reserves i resultat de l'exercici, menys els correctors (103, 108, 121, 557).",
      "Passiu no corrent: deutes a llarg termini (170, 173, 180…). Passiu corrent: deutes a curt termini (400, 4750, 476, 5200, 523, 485…).",
      "Comprovació final: actiu no corrent + actiu corrent = patrimoni net + passiu no corrent + passiu corrent.",
    ],
    examples: [
      {
        title: "Regularització de despeses",
        entry: entry([line(65000, "129")], [line(50000, "600"), line(15000, "640")]),
      },
      {
        title: "Regularització d'ingressos",
        entry: entry([line(90000, "700"), line(2000, "769")], [line(92000, "129")]),
      },
    ],
  },
];

/** Ampliacions de cada tema: més variants i exemples per estudiar sense fer cap test. */
const EXTRA: Record<string, Partial<Pick<TheorySection, "points" | "examples" | "traps">>> = {
  "compres-vendes": {
    points: [
      "Els descomptes dins de factura (comercials) rebaixen directament la base: no tenen compte propi.",
      "Les despeses accessòries de la compra (transport, assegurança del trajecte) són més cost de la compra (600).",
      "Envasos amb facultat de retorn: 406 (a retornar a proveïdors, rebaixa el deute) i 437 (a retornar per clients, rebaixa el dret).",
    ],
    examples: [
      {
        title: "Descompte del 2 % per pagament ràpid sobre una compra de 5.000 €",
        entry: entry([line(121, "400")], [line(100, "606"), line(21, "472")]),
      },
      {
        title: "Bestreta de 1.000 € + IVA a un proveïdor, per banc",
        entry: entry([line(1000, "407"), line(210, "472")], [line(1210, "572")]),
      },
    ],
  },
  existencies: {
    points: [
      "Preu mitjà ponderat (PMP) = (valor de les existències + valor de les entrades) / (unitats existents + unitats entrades). Cada sortida es valora al PMP del moment.",
      "Exemple de variació: EI 8.000 € i EF 9.500 €. El 610 queda amb saldo creditor de 1.500 €: menys despesa a la PyG.",
    ],
    examples: [
      {
        title: "Reversió d'un deteriorament de 400 €",
        entry: entry([line(400, "390")], [line(400, "793")]),
      },
    ],
  },
  "iva-is": {
    points: [
      "Quan es paga l'IVA a ingressar: 4750 a 572. Si surt a compensar, el 4700 es fa servir a la liquidació següent.",
      "Resultat de l'exercici = resultat abans d'impostos − impost sobre beneficis (630).",
    ],
    examples: [
      {
        title: "Pagament de l'IVA a ingressar de 2.500 €",
        entry: entry([line(2500, "4750")], [line(2500, "572")]),
      },
      {
        title:
          "Liquidació amb 800 € a compensar del trimestre anterior (repercutit 6.000, suportat 4.000)",
        entry: entry(
          [line(6000, "477")],
          [line(4000, "472"), line(800, "4700"), line(1200, "4750")],
        ),
      },
    ],
  },
  clients: {
    points: [
      "Si es dona de baixa un client que ja tenia deteriorament, es reconeix la pèrdua (650 a 436) i s'anul·la el deteriorament (490 a 794).",
      "Efecte descomptat impagat: el banc ens el carrega. L'efecte passa a impagat (4315 a 4311) i se salda el deute amb el banc (5208 a 572, amb les despeses al 626).",
      "Factoring: segons el criteri de classe, el banc avança el 100 % i, mentre el client no paga, hi ha un deute amb el banc (5209).",
    ],
    examples: [
      {
        title: "Baixa d'un client dubtós de 2.000 € amb deteriorament previ",
        entry: entry(
          [line(2000, "650"), line(2000, "490")],
          [line(2000, "436"), line(2000, "794")],
        ),
      },
      {
        title: "Efecte de 3.000 € descomptat i impagat (despeses 30 €)",
        entry: entry([line(3000, "5208"), line(30, "626")], [line(3030, "572")]),
      },
    ],
  },
  nomines: {
    points: [
      "Pagament posterior de la Seguretat Social: 476 a 572. Pagament de les retencions a Hisenda: 4751 a 572.",
      "Bestreta al treballador: 460 a 572; es descompta a la nòmina següent (a 460).",
    ],
    examples: [
      {
        title: "Ingrés de la Seguretat Social de 1.095 €",
        entry: entry([line(1095, "476")], [line(1095, "572")]),
      },
      {
        title: "Lloguer cobrat per avançat: 900 € corresponen a l'any vinent",
        entry: entry([line(900, "752")], [line(900, "485")]),
      },
    ],
  },
  immobilitzat: {
    points: [
      "El cost inclou el preu i les despeses fins que l'actiu funciona (transport, instal·lació, honoraris), però no l'IVA deduïble.",
      "En comprar un edifici, separa terreny (210, no s'amortitza) i construcció (211).",
      "Intangible: aplicacions informàtiques (206), propietat industrial (203)… S'amortitza amb 680 a 280.",
    ],
    examples: [
      {
        title: "Compra d'un local de 200.000 € (60.000 terreny) a pagar en 3 anys",
        entry: entry(
          [line(60000, "210"), line(140000, "211"), line(42000, "472")],
          [line(242000, "173")],
        ),
      },
      {
        title: "Amortització d'una aplicació informàtica de 3.000 € en 3 anys",
        entry: entry([line(1000, "680")], [line(1000, "280")]),
      },
    ],
  },
  "patrimoni-net": {
    points: [
      "Ampliació de capital amb prima d'emissió: el nominal va al 100 i l'excés al 110.",
      "Pagament del dividend: es paga el net i la retenció (19 %) és un deute amb Hisenda (4751).",
    ],
    examples: [
      {
        title: "Ampliació de 10.000 accions de 1 € emeses a 1,5 €",
        entry: entry([line(15000, "572")], [line(10000, "100"), line(5000, "110")]),
      },
      {
        title: "Pagament d'un dividend de 16.000 € amb retenció del 19 %",
        entry: entry([line(16000, "526")], [line(3040, "4751"), line(12960, "572")]),
      },
    ],
  },
  inversions: {
    points: [
      "Bons i obligacions: 541 (curt termini) o 251 (llarg termini). Els interessos meritats i no cobrats van al 546, i l'ingrés al 761.",
      "Crèdits concedits: 542 / 252. Els interessos són ingrés (762).",
    ],
    examples: [
      {
        title: "Compra de bons per 5.000 € a curt termini",
        entry: entry([line(5000, "541")], [line(5000, "572")]),
      },
      {
        title: "Interessos meritats de bons, pendents de cobrar, 150 €",
        entry: entry([line(150, "546")], [line(150, "761")]),
      },
      {
        title: "Fiança de 2.000 € lliurada per un lloguer de 5 anys",
        entry: entry([line(2000, "260")], [line(2000, "572")]),
      },
    ],
  },
  financament: {
    points: [
      "Pòlissa de crèdit: només és deute el que se n'ha disposat (5201).",
      "Interessos meritats i no pagats al tancament: 662 a 527.",
    ],
    examples: [
      {
        title: "Disposem 6.000 € d'una pòlissa de crèdit",
        entry: entry([line(6000, "572")], [line(6000, "5201")]),
      },
      {
        title: "Interessos meritats no pagats al tancament, 300 €",
        entry: entry([line(300, "662")], [line(300, "527")]),
      },
      {
        title: "Reclassificació de 10.000 € del llarg al curt termini",
        entry: entry([line(10000, "170")], [line(10000, "5200")]),
      },
    ],
  },
  tancament: {
    points: [
      "Ordre de tancament: ajustos (periodificacions, amortitzacions, deterioraments, existències, impost) → regularització → comptes anuals.",
    ],
    traps: [
      "Si el 129 té saldo deutor, el resultat és pèrdua: al patrimoni net resta.",
      "El 610 es regularitza com qualsevol compte del grup 6, sigui quin sigui el seu saldo.",
    ],
  },
};

export const TEORIA: readonly TheorySection[] = BASE.map((s) => {
  const x = EXTRA[s.slug];
  if (!x) return s;
  return {
    ...s,
    points: [...s.points, ...(x.points ?? [])],
    examples: [...(s.examples ?? []), ...(x.examples ?? [])],
    traps: [...(s.traps ?? []), ...(x.traps ?? [])],
  };
});
