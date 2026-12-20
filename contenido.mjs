export const META = {
  titulo: "Análisis de señales — Intro",
  subtitulo: "Primer parcial · 12 módulos",
  lead: "Definiciones claras, gráficas que se mueven y autoevaluación alineada al contenido del curso.",
  aviso: "Resumen didáctico: algunas definiciones (δ, límites) están simplificadas para el primer contacto.",
};

export const MODULOS = [
  {
    id: "m01",
    n: 1,
    titulo: "Señales continuas y discretas",
    lead: "Notación, ejemplos y por qué no mezclar x(t) con x[n].",
    cuerpo: [
      "Continua: x(t) definida en todo instante del intervalo; la gráfica es una curva.",
      "Discreta: x[n] solo en enteros; aparece al muestrear o en sistemas digitales.",
      "La misma idea física puede verse en ambos dominios; la notación evita confusiones en los parciales.",
    ],
    grafico: "continua",
    preguntas: q("m01", [
      ["¿Notación habitual de una secuencia discreta?", ["x(t)", "x[n]", "X(jω) siempre"], 1, "n entero → x[n]."],
      ["Una sinusoide analógica sin muestrear es…", ["Continua", "Discreta"], 0, "x(t) en el tiempo real."],
    ]),
  },
  {
    id: "m02",
    n: 2,
    titulo: "Señales sinusoidales y exponenciales",
    lead: "Amplitud, frecuencia, fase y constante de tiempo.",
    cuerpo: [
      "Sinusoide: x(t) = A cos(ω₀ t + φ). Periodo T₀ = 2π/ω₀ = 1/f.",
      "Exponencial real: x(t) = C e^{at}. Si a < 0, decae (τ = −1/a).",
      "Sinusoide amortiguada: e^{−at} cos(ω₀ t) — envolvente y oscilación (circuitos RLC).",
    ],
    interactivo: "m02",
    preguntas: q("m02", [
      [
        "x(t) = 5 cos(100π t). ¿Frecuencia en Hz?",
        ["50 Hz", "100 Hz", "100π Hz"],
        0,
        "f = ω/(2π) = 100π/(2π) = 50 Hz.",
      ],
      ["¿Qué parámetro desplaza la sinusoide en el tiempo?", ["φ (fase)", "Solo A", "τ de la exponencial"], 0, "φ adelanta o atrasa la onda."],
      ["Si a < 0 en C e^{at}, la envolvente…", ["Decae", "Crece sin límite"], 0, "Exponente negativo."],
    ]),
  },
  {
    id: "m03",
    n: 3,
    titulo: "Señales elementales",
    lead: "Impulso, escalón, rectángulo, sinc, tren, horquilla y antihorquilla.",
    cuerpo: [
      "Escalón u(t): 0 si t < 0, 1 si t > 0 (convención del curso).",
      "Impulso δ(t): resumen didáctico — pico en t = 0, área unitaria.",
      "sinc(t) = sin(t)/t; tren Σδ(t−kT); horquilla ∧ y antihorquilla ∨ (formas o pares de impulsos en ejercicios).",
    ],
    grafico: "sinc",
    preguntas: q("m03", [
      ["u(t) vale 1 cuando…", ["t > 0", "t < 0"], 0, "Convención habitual."],
      ["sinc(t) tiene máximo en…", ["t = 0 (límite 1)", "solo t = π"], 0, "sin t / t → 1."],
      ["Tren de impulsos cada T:", ["Σ δ(t − kT)", "solo u(t)"], 0, "Repetición en múltiplos de T."],
    ]),
  },
  {
    id: "m04",
    n: 4,
    titulo: "Operaciones entre señales elementales",
    lead: "Suma, producto, escalado y desplazamiento.",
    cuerpo: [
      "(x + y)(t) = x(t) + y(t); producto y escalado punto a punto.",
      "x(t − t₀) desplaza la gráfica hacia la derecha si t₀ > 0.",
      "x(−t) es reflexión en el eje del tiempo.",
    ],
    grafico: "escalon",
    preguntas: q("m04", [
      ["x(t − 2) respecto a x(t) se desplaza…", ["2 unidades a la derecha", "a la izquierda"], 0, "Retardo positivo."],
      ["3·x(t)…", ["Triplica amplitud", "Triplica el eje t"], 0, "Factor multiplica valores."],
    ]),
  },
  {
    id: "m05",
    n: 5,
    titulo: "Simetría par e impar",
    lead: "Descomposición x = x_e + x_o.",
    cuerpo: [
      "Par: x(t) = x(−t). Impar: x(t) = −x(−t).",
      "x_e(t) = (x(t) + x(−t))/2; x_o(t) = (x(t) − x(−t))/2.",
      "cos(ωt) es par; sin(ωt) es impar.",
    ],
    grafico: "coseno",
    preguntas: q("m05", [
      ["cos(ωt) es…", ["Par", "Impar"], 0, "cos(−θ) = cos θ."],
      ["sin(ωt) es…", ["Impar", "Par"], 0, "sin(−θ) = −sin θ."],
    ]),
  },
  {
    id: "m06",
    n: 6,
    titulo: "Señal asimétrica",
    lead: "Ni par ni impar (salvo la nula).",
    cuerpo: [
      "Ejemplo: x(t) = e^{−t} u(t) — vive en t ≥ 0.",
      "En ejercicios suele pedirse la descomposición par-impar aunque la original sea asimétrica.",
    ],
    grafico: "exp",
    preguntas: q("m06", [
      ["Señal causal no nula en t ≥ 0, en general es…", ["Asimétrica", "Siempre par"], 0, "Pierde simetría global."],
    ]),
  },
  {
    id: "m07",
    n: 7,
    titulo: "Señales periódicas",
    lead: "x(t + T) = x(t) y periodo fundamental.",
    cuerpo: [
      "T > 0 es periodo si la igualdad vale para todo t.",
      "El fundamental es el menor T positivo.",
      "Para cos(ωt), T = 2π/ω.",
    ],
    grafico: "coseno",
    preguntas: q("m07", [
      ["cos(2πt) tiene T = …", ["1", "2π", "no periódica"], 0, "ω = 2π → T = 1."],
      ["Si x(t+T)=x(t), entonces x(t+2T)…", ["= x(t)", "= 2x(t)"], 0, "Múltiplos repiten la forma."],
    ]),
  },
  {
    id: "m08",
    n: 8,
    titulo: "Periodo de señales especiales",
    lead: "Trenes, sumas de sinusoides y cuadradas.",
    cuerpo: [
      "Tren de pulsos: periodo = espaciado entre repeticiones.",
      "Suma de senos: periodo común solo si frecuencias son racionales entre sí.",
      "Identifica el patrón mínimo que se repite antes de calcular T.",
    ],
    grafico: "coseno",
    preguntas: q("m08", [
      ["Tren de impulsos cada T tiene periodo…", ["T", "T/2 siempre"], 0, "Coincide con el espaciado."],
    ]),
  },
  {
    id: "m09",
    n: 9,
    titulo: "Causalidad",
    lead: "La salida no anticipa la entrada.",
    cuerpo: [
      "Causal: y(t) solo depende de x(τ) con τ ≤ t.",
      "Independiente de linealidad: puedes tener sistemas causuales no lineales.",
    ],
    preguntas: q("m09", [
      ["Sistema causal si…", ["La salida no usa entradas futuras", "Siempre es lineal"], 0, "Propiedad temporal."],
    ]),
  },
  {
    id: "m10",
    n: 10,
    titulo: "Linealidad",
    lead: "Superposición y homogeneidad.",
    cuerpo: [
      "T(a x₁ + x₂) = a T(x₁) + T(x₂) en el sentido del curso.",
      "y = x² no es lineal; ganancia constante sí.",
    ],
    preguntas: q("m10", [
      ["y(t) = 2x(t) es…", ["Lineal", "No lineal"], 0, "Ganancia constante."],
      ["y(t) = x²(t) es…", ["No lineal", "Lineal"], 0, "Rompe superposición."],
    ]),
  },
  {
    id: "m11",
    n: 11,
    titulo: "Invariancia en el tiempo",
    lead: "Desplazar la entrada desplaza la salida.",
    cuerpo: [
      "T{x(t − t₀)} = y(t − t₀) si el sistema es invariante.",
      "Coeficientes que cambian con t → variante en el tiempo.",
    ],
    preguntas: q("m11", [
      ["Invariancia: un retraso en la entrada…", ["Produce el mismo retraso en la salida", "No afecta la salida"], 0, "Comportamiento estable en el tiempo."],
    ]),
  },
  {
    id: "m12",
    n: 12,
    titulo: "Ortogonalidad",
    lead: "Producto interno nulo entre señales.",
    cuerpo: [
      "Continuo: ∫ x(t) y(t) dt en el intervalo de interés.",
      "Discreto: Σ x[n] y[n].",
      "sin(ωt) y cos(ωt) en un periodo son ortogonales.",
    ],
    grafico: "coseno",
    preguntas: q("m12", [
      ["sin y cos en [0, T] con T = 2π/ω son…", ["Ortogonales", "Iguales en todo t"], 0, "Integral del producto en un periodo es 0."],
      ["Producto interno cero indica…", ["Sin componente común (en esa medida)", "Señales idénticas"], 0, "Definición de ortogonalidad."],
    ]),
  },
];

export const EXAMEN = [
  pick("m01", 0),
  pick("m02", 0),
  pick("m02", 1),
  pick("m03", 0),
  pick("m03", 1),
  pick("m04", 0),
  pick("m05", 0),
  pick("m05", 1),
  pick("m07", 0),
  pick("m09", 0),
  pick("m10", 1),
  pick("m11", 0),
  pick("m12", 0),
  {
    id: "ex14",
    texto: "x(t) = x(−t) define señal…",
    opciones: op(["Par", "Impar"]),
    correcta: "a",
    feedback: "Simetría par.",
  },
  {
    id: "ex15",
    texto: "¿Cuál no sigue de la linealidad?",
    opciones: op(["Causalidad obligatoria", "Superposición"]),
    correcta: "a",
    feedback: "Lineal ≠ causal.",
  },
];

export const IDENTIFICAR = [
  {
    id: "id1",
    grafico: "sinc",
    pregunta: "¿Qué señal es?",
    opciones: op(["Sinc", "Rectángulo", "Exponencial decreciente", "Horquilla"]),
    correcta: "a",
    feedback: "Máximo en el origen y ceros en enteros: sinc(t).",
  },
  {
    id: "id2",
    grafico: "horquilla",
    pregunta: "¿Qué señal es?",
    opciones: op(["Tren de impulsos", "Horquilla", "Antihorquilla", "Escalón"]),
    correcta: "b",
    feedback: "Dos lóbulos / forma ∧: horquilla en el curso.",
  },
  {
    id: "id3",
    grafico: "escalon",
    pregunta: "¿Qué señal es?",
    opciones: op(["Escalón u(t)", "δ(t)", "sinc", "Cosinusoidal pura"]),
    correcta: "a",
    feedback: "Salto en t = 0.",
  },
  {
    id: "id4",
    grafico: "antihorquilla",
    pregunta: "¿Qué señal es?",
    opciones: op(["Antihorquilla", "Rectángulo", "Impar forzada", "sinc"]),
    correcta: "a",
    feedback: "Valle central ∨: antihorquilla.",
  },
];

function op(textos) {
  return textos.map((t, i) => ({ id: String.fromCharCode(97 + i), texto: t }));
}

function q(mid, rows) {
  return rows.map((row, i) => ({
    id: `${mid}q${i + 1}`,
    texto: row[0],
    opciones: op(row[1]),
    correcta: String.fromCharCode(97 + row[2]),
    feedback: row[3],
  }));
}

function pick(modId, qi) {
  const m = MODULOS.find((x) => x.id === modId);
  const p = m.preguntas[qi];
  return { id: `ex-${p.id}`, texto: p.texto, opciones: p.opciones, correcta: p.correcta, feedback: p.feedback };
}