export interface Chapter {
  /** Segon en què comença. */
  at: number;
  title: string;
}

export interface Episode {
  n: number;
  title: string;
  /** Durada en segons. */
  duration: number;
  temes: readonly number[];
  chapters: readonly Chapter[];
}

/** Vídeos de teoria de Comptabilitat II (en castellà). Els fitxers són a `public/videos/c2`. */
export const VIDEOS: readonly Episode[] = [
  {
    n: 1,
    title: "La base y el inmovilizado material",
    duration: 1296,
    temes: [1, 2, 3, 4],
    chapters: [
      { at: 0, title: "Introducción" },
      { at: 22, title: "La base" },
      { at: 286, title: "Marco conceptual" },
      { at: 358, title: "El inmovilizado material" },
      { at: 373, title: "¿Cuánto cuesta de verdad?" },
      { at: 428, title: "Amortizar: repartir el coste" },
      { at: 520, title: "Deterioro: ¿vale lo que dicen los libros?" },
      { at: 625, title: "¿Nueva estimación o error?" },
      { at: 701, title: "Vender la máquina" },
      { at: 796, title: "Permutas: ¿por cuánto entra lo nuevo?" },
      { at: 918, title: "Leasing: ¿alquiler o compra disfrazada?" },
      { at: 1097, title: "Si tendrás que desmontarla" },
      { at: 1129, title: "Ahora te toca a ti" },
    ],
  },
  {
    n: 2,
    title: "Inmovilizado intangible y provisiones",
    duration: 1294,
    temes: [5, 11],
    chapters: [
      { at: 0, title: "Introducción" },
      { at: 37, title: "El inmovilizado intangible" },
      { at: 44, title: "Las siete cuentas del subgrupo 20" },
      { at: 95, title: "¿Se activa o es gasto?" },
      { at: 121, title: "Comprar una patente" },
      { at: 301, title: "Comprar software" },
      { at: 378, title: "Traspaso o alquiler" },
      { at: 431, title: "Concesiones: ¿qué pasa con los bienes al final?" },
      { at: 532, title: "Fondo de comercio: pagar de más" },
      { at: 737, title: "Provisiones" },
      { at: 744, title: "¿Se registra o no?" },
      { at: 807, title: "Dotar: un vertido en el río" },
      { at: 872, title: "Por qué crece una provisión" },
      { at: 941, title: "Provisión para impuestos" },
      { at: 1017, title: "Cerrar una fábrica" },
      { at: 1087, title: "Ganas casi todo el juicio" },
      { at: 1116, title: "El desmantelamiento, completo" },
      { at: 1156, title: "Ahora te toca a ti" },
    ],
  },
  {
    n: 3,
    title: "Existencias, clientes, ventas e IVA",
    duration: 1261,
    temes: [7, 8, 13, 15],
    chapters: [
      { at: 0, title: "Introducción" },
      { at: 18, title: "Las existencias" },
      { at: 22, title: "Dos momentos, dos cuentas" },
      { at: 41, title: "¿Dónde va cada descuento?" },
      { at: 170, title: "Por qué existe la variación de existencias" },
      { at: 226, title: "¿Vale lo que hay en el almacén?" },
      { at: 289, title: "Los deudores comerciales" },
      { at: 294, title: "¿Y si no te pagan? Dos métodos" },
      { at: 415, title: "El viaje de una letra" },
      { at: 572, title: "Factoring: ¿quién asume el impago?" },
      { at: 646, title: "Periodificar: cada mes, a su año" },
      { at: 766, title: "Ingresos por ventas y servicios" },
      { at: 928, title: "El impuesto sobre el valor añadido" },
      { at: 934, title: "El IVA pasa por ti, pero no es tuyo" },
      { at: 1056, title: "Comprar y vender fuera" },
      { at: 1118, title: "Ahora te toca a ti" },
    ],
  },
  {
    n: 4,
    title: "Inversiones financieras, préstamos y moneda extranjera",
    duration: 1129,
    temes: [6, 12, 16],
    chapters: [
      { at: 0, title: "Introducción" },
      { at: 18, title: "Las inversiones financieras" },
      { at: 26, title: "¿Para qué lo has comprado?" },
      { at: 88, title: "Para especular" },
      { at: 285, title: "Para mandar" },
      { at: 348, title: "Para cobrar" },
      { at: 522, title: "La cuarta cartera" },
      { at: 588, title: "La financiación ajena" },
      { at: 673, title: "Moneda extranjera" },
      { at: 678, title: "¿Multiplico o divido?" },
      { at: 712, title: "¿Se ajusta al cierre?" },
      { at: 997, title: "Ahora te toca a ti" },
    ],
  },
  {
    n: 5,
    title: "Fondos propios, subvenciones e impuesto sobre sociedades",
    duration: 1227,
    temes: [9, 10, 14],
    chapters: [
      { at: 0, title: "Introducción" },
      { at: 18, title: "Los fondos propios" },
      { at: 25, title: "Emitir acciones: tres pasos" },
      { at: 143, title: "Los gastos de emitir acciones" },
      { at: 235, title: "¿Cuánto vale una acción?" },
      { at: 267, title: "Vender tus propias acciones" },
      { at: 350, title: "Repartir el beneficio: el orden" },
      { at: 495, title: "Las subvenciones" },
      { at: 500, title: "¿Para qué te lo dan, y quién?" },
      { at: 557, title: "El circuito de la subvención de capital" },
      { at: 697, title: "Te regalan una máquina" },
      { at: 759, title: "El impuesto sobre sociedades" },
      { at: 766, title: "Contabilidad y Hacienda no opinan igual" },
      { at: 789, title: "La escalera del impuesto" },
      { at: 866, title: "Impuesto diferido: ¿qué te deben, o qué debes?" },
      { at: 1017, title: "El resultado del ejercicio" },
      { at: 1055, title: "Ahora te toca a ti" },
    ],
  },
];

export const videoFile = (n: number, ext: "mp4" | "vtt" | "jpg") =>
  `/videos/c2/episodi-${n}.${ext}`;
