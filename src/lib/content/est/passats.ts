/**
 * Exàmens d'altres anys, amb els enunciats reescrits i les mateixes dades. Els gràfics de l'original
 * que calien per respondre s'han convertit en taules o dades al text.
 */
import type { Figure } from "@/lib/engine";
import { createCollector } from "./helpers";

type Q = readonly [
  tema: number,
  q: string,
  ok: string,
  why: string,
  wrong: ReadonlyArray<readonly [string, string]>,
  extra?: { ctx?: string; fig?: Figure; steps?: readonly string[] },
];

export interface PastExam {
  id: string;
  title: string;
  /** Ids de les plantilles, en l'ordre de l'examen. */
  templates: readonly string[];
}

function exam(id: string, title: string, qs: readonly Q[]) {
  const { T, templates } = createCollector(`ex_${id}_`);
  qs.forEach(([tema, q, ok, why, wrong, x], i) =>
    T(String(i + 1).padStart(2, "0"), tema, () => ({ q, ok, why, wrong, ...x })),
  );
  return { info: { id, title, templates: templates.map((t) => t.id) }, templates };
}

const table = (head: string[], ...rows: string[][]): Figure => ({ kind: "table", head, rows });

const g2013 = exam("g2013", "Enero de 2013", [
  [
    3,
    "¿Cuántos días dura como máximo el 25 % de los componentes con menos vida?",
    "500",
    "Es el primer cuartil: la observación 20 de 80, que está en la tercera fila (hoja 5).",
    [
      ["140", "Es el resultado de leer mal la unidad de hoja."],
      ["1.400", "No corresponde a la observación 20."],
      ["50", "Falta multiplicar por la unidad de hoja (100)."],
    ],
    {
      ctx: "Vida útil (días) de 80 componentes. Primeras filas del diagrama de tallo y hojas, con unidad de hoja 100. Las dos primeras filas suman 10 observaciones.",
      fig: {
        kind: "text",
        text: "0 * | (4 hojas: 0 y 1)\n  t | (6 hojas: 2 y 3)\n  f | 444444555555\n  …",
      },
    },
  ],
  [
    3,
    "¿Cuál es el descuento medio de la factura?",
    "3,225 %",
    "Se pondera por importe: 806,25 / 250.",
    [
      ["3,0625 %", "Es la media simple de los porcentajes."],
      ["2,5 %", "Es el descuento de un solo artículo."],
      ["3,6 %", "No sale de ponderar por importe."],
    ],
    {
      fig: table(
        ["Artículo", "Unidades", "Precio (€)", "Descuento"],
        ["Sobres", "10", "8", "5 %"],
        ["Folios", "14", "2,5", "1,75 %"],
        ["Archivador", "10", "12", "2,5 %"],
        ["CD", "30", "0,5", "3 %"],
      ),
      steps: [
        "Importes: 80, 35, 120 y 15; total 250",
        "(80·5 + 35·1,75 + 120·2,5 + 15·3) / 250 = 3,225",
      ],
    },
  ],
  [
    1,
    "En una encuesta, el nivel de renta se codifica como 0 baja, 1 media y 2 alta. ¿Qué tipo de variable es?",
    "Cualitativa ordinal",
    "Los números son etiquetas de categorías ordenadas.",
    [
      ["Cuantitativa discreta", "Los códigos no miden ni cuentan nada."],
      ["Cualitativa dicotómica", "Hay tres categorías, no dos."],
      ["Cuantitativa continua", "No es una medida."],
    ],
  ],
  [
    3,
    "Un trabajador tarda 100, 240 y 38 minutos en envasar X1, X2 y X3. ¿En cuál ocupa peor posición relativa?",
    "X2",
    "Es un tiempo: la peor es la mayor Z (0,242).",
    [
      ["X1", "Z = 0,224."],
      ["X3", "Z = 0,169."],
      ["En ninguno: no se pueden comparar", "La tipificación lo permite."],
    ],
    {
      fig: table(
        ["", "Media", "Varianza"],
        ["X1", "88", "2.873"],
        ["X2", "218,3", "8.030"],
        ["X3", "33,2", "805"],
      ),
    },
  ],
  [
    3,
    "En 50 escuelas, el número de alumnos por aula tiene media 28 y CV 0,35. La subvención es de 150 u.m. más 12 por alumno. Su media y su CV son:",
    "486 y 0,24",
    "S = 9,8; 12·9,8 / 486 = 0,242.",
    [
      ["486 y 0,33", "La desviación no está bien transformada."],
      ["486 y 0,38", "La parte fija hace bajar el CV, no subir."],
      ["486 y 0,45", "La parte fija hace bajar el CV, no subir."],
    ],
  ],
  [
    3,
    "¿Qué sucursal tiene el ingreso medio más representativo?",
    "X2",
    "Tiene el menor CV: 0,353.",
    [
      ["X1", "CV = 0,550."],
      ["X3", "CV = 0,377."],
      ["Las tres por igual", "Los CV son distintos."],
    ],
    {
      fig: table(
        ["", "Media", "Desv. estándar"],
        ["X1", "171,93", "94,6"],
        ["X2", "75,15", "26,5"],
        ["X3", "402,68", "151,8"],
      ),
    },
  ],
  [
    3,
    "¿Qué resumen corresponde a este diagrama de caja?",
    "Media 25, asimetría −1,25, curtosis 1,7",
    "La cola está a la izquierda: asimetría negativa y media menor que la mediana.",
    [
      [
        "Media 32,5, asimetría −1,25, curtosis −1,7",
        "La media no puede quedar por encima de Q3 con cola a la izquierda.",
      ],
      ["Media 8,5, asimetría 2,5, curtosis 1,7", "La asimetría es negativa."],
      ["Media 25, asimetría 2,5, curtosis 1,7", "La asimetría es negativa."],
    ],
    {
      ctx: "Valores aproximados leídos del gráfico original.",
      fig: { kind: "boxplot", min: 13, q1: 22, median: 28, q3: 31, max: 35, outliers: [1, 10] },
    },
  ],
  [
    4,
    "Con independencia estadística, ¿qué frecuencia conjunta se espera para Vivienda y Superior?",
    "3,75",
    "30 · 10 / 80.",
    [
      ["3", "No es el producto de las marginales entre el total."],
      ["300", "Falta dividir por el total."],
      ["4", "Es la observada, no la esperada."],
    ],
    {
      ctx: "Problema más preocupante según el nivel de estudios:",
      fig: table(
        ["Estudios", "Paro", "Delincuencia", "Vivienda"],
        ["Primario", "20", "5", "5"],
        ["Secundario", "12", "7", "1"],
        ["Superior", "18", "8", "4"],
      ),
    },
  ],
  [
    4,
    "La recta que explica las altas (Y) según los vendedores (X) y su R² son:",
    "Ŷ = 17 + 0,65X; R² = 0,3113",
    "b = 91/140 y a = 30 − 0,65·20.",
    [
      ["Ŷ = 17 + 0,65X; R² = 0,6476", "El R² no es correcto: 91² / (140·190) = 0,3113."],
      ["Ŷ = 11,25 + 0,9375X; R² = 0,6476", "La pendiente no es S_XY/S²_X."],
      ["Ŷ = 11,25 + 0,9375X; R² = 0,3113", "La pendiente no es S_XY/S²_X."],
    ],
    {
      ctx: "25 sucursales: ΣY = 750, ΣX = 500, ΣXY = 17.184, ΣY² = 27.060, ΣX² = 13.360.",
      steps: ["S_XY = 2.184/24 = 91", "S²_X = 3.360/24 = 140", "S²_Y = 4.560/24 = 190"],
    },
  ],
  [
    4,
    "Una nube de puntos decrece claramente, con X entre 0 y 30. ¿Qué resultado encaja?",
    "S_XY = −243, S_X = 9, S_Y = 36",
    "r = −0,75.",
    [
      ["S_XY = 243, S_X = −9, S_Y = 36", "Una desviación no puede ser negativa."],
      ["S_XY = 243, S_X = 49, S_Y = 36", "La covarianza debe ser negativa."],
      [
        "S_XY = −243, S_X = 49, S_Y = 36",
        "r sería −0,14, casi nula, y S_X = 49 es demasiado para datos entre 0 y 30.",
      ],
    ],
  ],
  [
    4,
    "De cuatro rectas de consumo según la renta, solo es admisible Ŷ = 11,25 + 0,60X. ¿Qué consumo predice para una renta de 235?",
    "152,25",
    "11,25 + 0,60·235.",
    [
      ["141", "Falta el término independiente."],
      ["206,25", "No sale de esa recta."],
      ["435,75", "No sale de esa recta."],
    ],
  ],
  [
    5,
    "El despertador suena el 70 % de los días, el móvil el 80 % y ambos el 60 %. ¿Probabilidad de que suene solo uno?",
    "0,3",
    "0,7 + 0,8 − 2·0,6.",
    [
      ["0,4", "No resta bien la intersección."],
      ["0,2", "Es la de que suene solo el móvil."],
      ["0,1", "Es la de que suene solo el despertador."],
    ],
  ],
  [
    5,
    "El 40 % de los contribuyentes hace su declaración (8 % con error), el 20 % usa una gestoría (10 % con error) y el resto confirma el borrador, sin errores. Si una tiene error, ¿probabilidad de que sea de la gestoría?",
    "0,385",
    "0,020 / 0,052.",
    [
      ["0,615", "Es la del contribuyente."],
      ["0,052", "Es la probabilidad total de error."],
      ["0,19", "No es el cociente entre la vía y la total."],
    ],
  ],
  [
    6,
    "X toma los valores enteros de 0 a 10, todos con probabilidad no nula. Es cierto que:",
    "P(X ≤ 0) no puede superar a P(X ≤ 1)",
    "La función de distribución es no decreciente.",
    [
      ["P(X = 0) es cero", "El enunciado dice que no es nula."],
      ["P(X = 1) es siempre mayor que P(X = 0)", "La cuantía puede tener cualquier forma."],
      ["Su función de cuantía no puede ser decreciente", "Sí puede serlo."],
    ],
  ],
  [
    6,
    "Un proceso se intenta dos veces. La primera falla con probabilidad 0,30; la segunda, con 0,1 tras un éxito y 0,4 tras un fracaso. La esperanza y la varianza del número de fracasos son:",
    "0,49 y 0,4899",
    "P(0) = 0,63; P(1) = 0,25; P(2) = 0,12.",
    [
      ["0,61 y 0,4731", "Las probabilidades no son las del árbol."],
      ["0,61 y 0,2979", "Las probabilidades no son las del árbol."],
      ["0,49 y 0,3084", "La varianza es 0,73 − 0,49²."],
    ],
    { steps: ["E(X) = 0,25 + 2·0,12 = 0,49", "E(X²) = 0,25 + 4·0,12 = 0,73"] },
  ],
  [
    6,
    "El error de peso (kg) de un paquete de 5 kg tiene F(x) = (x³ + 3x + 4)/8 en [−1, 1]. Si pesa menos de 5,25 kg, ¿probabilidad de que no pase de 4,75?",
    "0,679",
    "F(−0,25)/F(0,25) = 0,4043/0,5957.",
    [
      ["0,279", "No es el cociente de los dos valores de F."],
      ["0,356", "No es el cociente de los dos valores de F."],
      ["0,485", "No es el cociente de los dos valores de F."],
    ],
  ],
  [
    7,
    "El peso de las latas es normal de media 2 kg y desviación 400 g. De 100.000 latas, ¿cuántas pesarán menos de 1,6 kg?",
    "15.866",
    "Z = −1; P = 0,15866.",
    [
      ["6.681", "Corresponde a Z = −1,5."],
      ["30.854", "Corresponde a Z = −0,5."],
      ["11.507", "Corresponde a Z = −1,2."],
    ],
  ],
]);

const j2014 = exam("j2014", "Julio de 2014", [
  [
    3,
    "Sobre la cilindrada (cc) de 68 vehículos, ¿qué es FALSO?",
    "La media es menor que la mediana",
    "La cola está a la derecha: la media es mayor que la mediana.",
    [
      ["La mediana está entre 2.500 y 2.900", "Es cierto: es 2.700."],
      ["El mínimo es 1.100 y el máximo 7.200", "Es cierto."],
      ["La asimetría es positiva", "Es cierto: cola a la derecha."],
    ],
    {
      fig: {
        kind: "boxplot",
        min: 1100,
        q1: 1700,
        median: 2700,
        q3: 4900,
        max: 7200,
        outliers: [],
      },
    },
  ],
  [
    2,
    "Puntuación de 300 participantes. Se sabe que N(15) = 30, N(20) = 60, N(25) = 150 y N(35) = 258. ¿Qué es FALSO?",
    "El decil 1 es 30 participantes",
    "Un cuantil es un valor de la variable: el decil 1 es 15 puntos.",
    [
      ["El decil 2 es 20 puntos", "Es cierto: N = 60."],
      ["La mediana es 25 puntos", "Es cierto: N = 150."],
      ["El percentil 86 es 35 puntos", "Es cierto: 0,86·300 = 258."],
    ],
  ],
  [
    3,
    "El 45 % de la población vive en A (renta media 3.000), el 35 % en B (6.000) y el resto en C. La media global es 5.050. ¿Cuál es la de C?",
    "8.000",
    "5.050 = 1.350 + 2.100 + 0,2·x.",
    [
      ["4.000", "No cumple la media global."],
      ["5.000", "No cumple la media global."],
      ["No se puede calcular sin la población total", "Bastan los pesos."],
    ],
  ],
  [
    3,
    "Un trabajador tarda 100, 250 y 38 minutos en montar X1, X2 y X3. ¿En qué montaje lo colocarías?",
    "X3",
    "Menos tiempo es mejor: tiene la menor Z (0,214).",
    [
      ["X1", "Z = 0,264."],
      ["X2", "Z = 0,250."],
      ["En cualquiera: las Z son iguales", "Son distintas."],
    ],
    {
      fig: table(
        ["", "Media", "Varianza"],
        ["X1", "88", "2.073"],
        ["X2", "218,3", "16.030"],
        ["X3", "33,2", "505"],
      ),
    },
  ],
  [
    3,
    "¿Qué política reduce más la dispersión relativa del salario?",
    "Un aumento lineal de 60 €",
    "Sube la media sin cambiar la desviación.",
    [
      ["Una reducción lineal de 30 €", "Sube el CV."],
      ["Un aumento del 5 %", "No cambia el CV."],
      ["Una reducción del 10 %", "No cambia el CV."],
    ],
  ],
  [
    3,
    "Edad de 127 trabajadores temporales: Q1 = 29, mediana 37, Q3 = 47 y máximo 65. ¿Qué es FALSO?",
    "La edad máxima del 50 % más joven es 47 años",
    "Es la mediana: 37.",
    [
      ["La edad máxima es 65 años", "Es cierto."],
      ["La edad máxima del 25 % más joven es 29 años", "Es cierto: Q1."],
      ["Unos 32 trabajadores tienen como mínimo 47 años", "Es cierto: el 25 % de 127."],
    ],
  ],
  [
    4,
    "La recta que explica la tasa de infección (Y) según la inversión (X) es:",
    "Ŷ = 66 − 0,42X",
    "b = −225/534,375 y a = 58 + 0,42·19.",
    [
      ["Ŷ = 50 − 0,42X", "El término independiente es ȳ − b·x̄ = 66."],
      ["Ŷ = 93,92 − 2,046X", "Es la regresión de X sobre Y."],
      ["Ŷ = 16,16 − 2,046X", "La pendiente no es S_XY/S²_X."],
    ],
    { ctx: "25 hospitales: ΣY = 1.450, ΣX = 475, ΣXY = 22.150, ΣY² = 88.360, ΣX² = 21.850." },
  ],
  [
    4,
    "En una tabla de región por mercado hay 200 empresas del Centro y 220 en el mercado regional; 67 cumplen ambas cosas. Es CIERTO que:",
    "El 30,45 % de las que operan en el mercado regional son del Centro",
    "67/220.",
    [
      ["El 30,45 % de las del Centro operan en el mercado regional", "Sería 67/200 = 33,5 %."],
      [
        "El 33,5 % de las que operan en el mercado regional son del Centro",
        "33,5 % está condicionado al Centro.",
      ],
      ["Las dos variables son independientes", "No se puede deducir de estos datos."],
    ],
  ],
  [
    4,
    "V(X) = 121,875, V(Y) = 526,37 y Cov = −249,375. X sube un 18 % e Y baja un 5 %. Las nuevas V(X), V(Y) y Cov son:",
    "169,70; 475,05; −279,55",
    "Factores 1,18², 0,95² y 1,18·0,95.",
    [
      ["169,70; 475,05; 279,55", "La covarianza mantiene el signo."],
      ["143,81; 500,05; −279,55", "En las varianzas el factor va al cuadrado."],
      ["121,88; 526,37; −249,38", "Solo se conservan al sumar constantes."],
    ],
  ],
  [
    4,
    "Ŷ = 412,96 + 11,4213X (Y comisión en €, X ventas en miles de €), con R² = 0,7677. Es CIERTO que:",
    "Con 50.000 € de ventas se espera una comisión de 984,02 €",
    "412,96 + 11,4213·50.",
    [
      ["Con 2 € más de ventas, la comisión sube 22,84 €", "X va en miles de euros."],
      [
        "La recta explica el 90,67 % de la variación de las ventas",
        "Explica el 76,77 % de la variación de la comisión.",
      ],
      ["Con 1.000 € más, la comisión sube un 11,42 %", "Son euros, no porcentaje."],
    ],
  ],
  [
    4,
    "¿Qué variable explica mejor Y y qué porcentaje de su variación recoge?",
    "X2, el 87 %",
    "185,484² / (66,274·596,168) = 0,871.",
    [
      ["X1, el 83 %", "Su R² es menor."],
      ["X1, el 91 %", "Es r de X1, no R²."],
      ["X2, el 93 %", "Es r, no R²."],
    ],
    {
      fig: table(
        ["", "X1", "X2", "Y"],
        ["X1", "6,854", "−0,086", "58,443"],
        ["X2", "−0,086", "66,274", "185,484"],
        ["Y", "58,443", "185,484", "596,168"],
      ),
    },
  ],
  [
    5,
    "Un paquete se pierde con probabilidad 0,05 por ferrocarril (25 % de los envíos), 0,10 por carretera (40 %) y 0,02 por avión (resto). Si se ha perdido, ¿probabilidad de que fuera por avión?",
    "0,1176",
    "0,007 / 0,0595.",
    [
      ["0,672", "Es la de la carretera."],
      ["0,21", "Es la del ferrocarril."],
      ["0,0672", "No es el cociente correcto."],
    ],
  ],
  [
    5,
    "P(A) = P(B) = 0,4. La probabilidad de que no ocurra ninguno es:",
    "Mayor que 0,3 si son independientes y menor si son incompatibles",
    "0,36 y 0,2.",
    [
      ["Menor que 0,3 si son independientes y mayor si son incompatibles", "Está al revés."],
      ["Menor que 0,3 en ambos casos", "Con independencia es 0,36."],
      ["Mayor que 0,3 en ambos casos", "Si son incompatibles es 0,2."],
    ],
  ],
  [
    5,
    "Cuatro concursantes prueban, por turnos, una llave de su propio juego de 5 (solo una abre el cofre, con 50.000 €). El coste esperado del premio está:",
    "Por debajo de 30.000 €",
    "50.000·(1 − 0,8⁴) = 29.520.",
    [
      ["Entre 30.000 y 31.000 €", "Es 29.520 €."],
      ["Entre 31.000 y 32.000 €", "Es 29.520 €."],
      ["Por encima de 32.000 €", "Es 29.520 €."],
    ],
  ],
  [
    6,
    "X tiene densidad x/2 en [0, 2]. La esperanza y la varianza de Y = 3X + 1 son:",
    "5 y 2",
    "E(X) = 4/3 y V(X) = 2/9.",
    [
      ["5 y 4/3", "La varianza se multiplica por 9."],
      ["5 y 8", "La varianza de X es 2/9."],
      ["4/3 y 15", "4/3 es la esperanza de X."],
    ],
  ],
  [
    7,
    "El peso de las latas es normal de media 4,6 kg y desviación 400 g. De 10.000, ¿cuántas pesan menos de 4 kg?",
    "668",
    "Z = −1,5; P = 0,0668.",
    [
      ["6.681", "Tiene un cero de más."],
      ["3.340", "No corresponde a Z = −1,5."],
      ["334", "Es la mitad."],
    ],
  ],
]);

const SAL = {
  ctx: "Salario por hora (€) según la antigüedad:",
  fig: table(
    ["Antigüedad", "Media", "Desv.", "Q1", "Mediana", "Q3", "Máx.", "n"],
    ["Menos de 5", "10,14", "6,12", "", "", "", "", "91"],
    ["Entre 5 y 10", "12,02", "6,64", "7,236", "9,815", "14,825", "38,663", "116"],
    ["Más de 10", "15,97", "8,23", "", "", "", "", "272"],
  ),
};
const MAT = {
  ctx: "Matriz de varianzas y covarianzas. Medias: X1 = 44,3, X2 = 34,80, Y = 27,48.",
  fig: table(
    ["", "X1", "X2", "Y"],
    ["X1", "16,17", "4,70", "2,82"],
    ["X2", "4,70", "1,95", "1,34"],
    ["Y", "2,82", "1,34", "1,37"],
  ),
};
const g2015 = exam("g2015", "Enero de 2015", [
  [
    2,
    "En el diagrama en escalera de los créditos concedidos en 400 días, F pasa de 0,2 a 0,4 en x = 4. ¿En cuántos días se concedieron exactamente 4?",
    "80",
    "El salto es 0,2.",
    [
      ["20", "Es el porcentaje."],
      ["160", "Son los días con 4 o menos."],
      ["100", "No corresponde al salto."],
    ],
  ],
  [
    2,
    "Precio del m³ de agua en 50 capitales. En el diagrama de tallo y hojas (unidad de hoja 0,01), la fila 10 es 2 2 2 4 4 4 5 7 y por encima quedan 17 capitales. ¿Cuál es el precio mínimo del 36 % con el agua más cara?",
    "1,07 €",
    "El 36 % son 18: las 17 de arriba y la mayor de la fila 10.",
    [
      ["1,02 €", "Es la menor de la fila 10."],
      ["10,7 €", "La unidad de hoja es 0,01."],
      ["1,04 €", "Dejaría por encima más de 18 capitales."],
    ],
  ],
  [
    3,
    "El salario medio por hora del total es:",
    "13,91 €",
    "Es la media ponderada por n: 6.660,9 / 479.",
    [
      ["12,71 €", "Es la media simple de las tres medias."],
      ["12,25 €", "No está ponderada por n."],
      ["7.237,29 €", "No está dividida correctamente."],
    ],
    SAL,
  ],
  [
    3,
    "José (3 años de antigüedad) cobra 9,5 €/h; Miguel (8 años), 11,7; Ramón (12 años), 14. ¿Quién está peor situado en su grupo?",
    "Ramón",
    "Z = −0,239, la más baja.",
    [
      ["José", "Z = −0,105."],
      ["Miguel", "Z = −0,048."],
      ["No se pueden comparar", "La tipificación lo permite."],
    ],
    SAL,
  ],
  [
    3,
    "Sobre el grupo «Entre 5 y 10», ¿qué es FALSO?",
    "87 trabajadores cobran entre 9,815 y 38,663 €",
    "Entre la mediana y el máximo está el 50 %: 58.",
    [
      ["El 25 % mejor pagado cobra como mínimo 14,825 €", "Es cierto: Q3."],
      ["29 trabajadores cobran menos de 7,236 €", "Es cierto: el 25 % de 116."],
      ["El salario máximo es atípico", "Es cierto: el límite es 26,21."],
    ],
    SAL,
  ],
  [
    3,
    "El número de aciertos X tiene desviación 20 y CV 0,40. La puntuación es 0,15X − 0,05·(40 − X). Su CV es:",
    "0,5",
    "X' = 0,20X − 2: media 8 y desviación 4.",
    [
      ["0,667", "La transformación no está bien simplificada."],
      ["0,545", "La transformación no está bien simplificada."],
      ["0,4", "Solo se conserva si no hay término independiente."],
    ],
  ],
  [
    3,
    "¿Qué es FALSO sobre la desviación estándar?",
    "Solo toma valores entre 0 y 1",
    "No tiene límite superior.",
    [
      ["No le afectan los cambios de origen", "Es cierto."],
      ["Dividida por el valor absoluto de la media es el CV", "Es cierto."],
      ["Mide la dispersión respecto a la media", "Es cierto."],
    ],
  ],
  [
    3,
    "¿Qué resumen corresponde a este diagrama de caja?",
    "Media 12,5, asimetría 2,5, curtosis 1,7",
    "Cola a la derecha: media mayor que la mediana (10).",
    [
      ["Media 8,5, asimetría −1,25, curtosis 1,7", "La asimetría es positiva."],
      ["Media 12,5, asimetría −1,25, curtosis 1,7", "La asimetría es positiva."],
      ["Media 8,5, asimetría 2,5, curtosis 1,7", "La media debe superar a la mediana."],
    ],
    {
      ctx: "Valores aproximados leídos del gráfico original.",
      fig: { kind: "boxplot", min: 3, q1: 7, median: 10, q3: 14, max: 24, outliers: [27, 31, 45] },
    },
  ],
  [
    4,
    "El 42 % de las empresas opera en el mercado nacional y el 40 % en el regional; el 15 % tiene entre 20 y 40 trabajadores y el 55 % menos de 20. Si tamaño y mercado son independientes, es CIERTO que:",
    "El 6,3 % opera en el mercado nacional y tiene entre 20 y 40 trabajadores",
    "0,42·0,15.",
    [
      [
        "De las del mercado regional, el 55 % tiene como mínimo 20 trabajadores",
        "El 55 % tiene menos de 20.",
      ],
      [
        "El 30,45 % es del mercado regional y tiene más de 40 trabajadores",
        "Sería 0,40·0,30 = 12 %.",
      ],
      [
        "Las del mercado nacional son, de media, más grandes",
        "Con independencia, la media es la misma.",
      ],
    ],
  ],
  [
    4,
    "¿Qué recta explica mejor Y?",
    "Ŷ = 3,57 + 0,687·X2",
    "R² de X2 = 0,672, frente a 0,359 de X1.",
    [
      ["Ŷ = 19,75 + 0,174·X1", "X1 explica menos."],
      ["Ŷ = 0,174 + 19,75·X1", "X1 explica menos y los coeficientes están cambiados."],
      ["Ŷ = 0,688 + 3,566·X2", "Los coeficientes están cambiados."],
    ],
    MAT,
  ],
  [
    4,
    "La proporción de variación de Y que explica la recta elegida (la de X2) es:",
    "0,6721",
    "1,34² / (1,95·1,37).",
    [
      ["0,3589", "Es la de X1."],
      ["0,8198", "Es r, no R²."],
      ["0,5991", "Es la r de X1."],
    ],
    MAT,
  ],
  [
    4,
    "Con Ŷ = 3,57 + 0,687·X2, si X2 = 30, la predicción de Y es:",
    "24,2",
    "3,57 + 20,61.",
    [
      ["24,2 %", "Y no es un porcentaje."],
      ["20,6", "Falta el término independiente."],
      ["25", "No sale de la recta."],
    ],
  ],
  [
    4,
    "¿Qué es FALSO sobre el coeficiente de correlación lineal?",
    "Solo toma valores no negativos",
    "Va de −1 a 1.",
    [
      ["Si X e Y son independientes, es 0", "Es cierto."],
      ["Mide la asociación lineal entre variables cuantitativas", "Es cierto."],
      ["Es la covarianza de las variables tipificadas", "Es cierto."],
    ],
  ],
  [
    5,
    "El 40 % del censo son mujeres; votó el 60 % de ellas, y el 80 % de las que votaron eligió el partido progresista. ¿Probabilidad de elegir a una mujer que votó a ese partido?",
    "0,192",
    "0,4·0,6·0,8.",
    [
      ["0,032", "No es el producto de las tres."],
      ["0,128", "No es el producto de las tres."],
      ["0,048", "Usa el 20 % que no lo votó."],
    ],
  ],
  [
    5,
    "Tres máquinas producen lo mismo. A hace el triple de piezas negras que rojas; B, el doble; C, solo rojas. Si sale una roja, ¿probabilidad de que sea de A?",
    "0,1579",
    "(1/4) / (1/4 + 1/3 + 1).",
    [
      ["0,6316", "Es la de C."],
      ["0,5277", "Es la probabilidad total de roja."],
      ["No se puede saber sin el número de piezas", "Bastan las proporciones."],
    ],
  ],
  [
    6,
    "P(X = x) = k(20 − 2x) para x = 2, 4, 6, 8. ¿Probabilidad de X ≤ 4 si se sabe que X ≤ 6?",
    "0,7778",
    "28/36.",
    [
      ["0,5", "Supone valores equiprobables."],
      ["0,4286", "No es el cociente correcto."],
      ["0,7", "Falta condicionar: 28/40."],
    ],
  ],
  [
    6,
    "La demanda (litros) tiene densidad −6x(x − 1) en [0, 1]. Si el litro cuesta 5,5 €, ¿a qué precio se gana de media 2,5 € al día?",
    "10,5 €",
    "E(X) = 0,5: (p − 5,5)·0,5 = 2,5.",
    [
      ["8 €", "Supone una demanda media de 1 litro."],
      ["12 €", "Daría 3,25 €."],
      ["9,5 €", "Daría 2 €."],
    ],
  ],
  [
    7,
    "Los salarios de 10.000 trabajadores son normales, de media 1.500 € y desviación 75 €. ¿Cuántos cobran entre 1.550 y 1.650 €, aproximadamente?",
    "2.287",
    "F(2) − F(0,67) = 0,9772 − 0,7486 (con la tabla).",
    [
      ["3.232", "No es la diferencia de los dos valores."],
      ["4.706", "No es la diferencia de los dos valores."],
      ["9.772", "Son los que cobran menos de 1.650 €."],
    ],
  ],
]);

export const PAST_EXAMS: readonly PastExam[] = [g2015.info, j2014.info, g2013.info];
export const pastTemplates = [...g2013.templates, ...j2014.templates, ...g2015.templates];
