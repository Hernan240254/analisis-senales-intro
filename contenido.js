(function () {
"use strict";
const META = {
  titulo: "Análisis de señales — Intro",
  subtitulo: "Primer parcial · 12 módulos",
  lead: "Una señal es algo que cambia con el tiempo: un sonido, un frame de video, un paquete de red. Aquí se oye, se ve y después se escribe con fórmulas.",
  aviso: "Resumen didáctico: algunas definiciones (δ, límites) están simplificadas para el primer contacto.",
};

const LANDING = {
  paraQue: {
    titulo: "¿Para qué sirve el análisis de señales?",
    lead: "El curso te pide escribir x(t). Antes de eso, conviene oír qué es x(t): un tono que no se corta. Y oír x[n]: el mismo tono a pedacitos.",
    puntos: [
      "Si suena continuo, lo escribimos x(t). Si llega a golpes (muestras, paquetes, frames), x[n].",
      "Un retraso se oye: eco. Una distorsión se oye: el tono se ensucia. Eso es el sistema trabajando.",
      "El examen pide la fórmula; esta app te deja pulsar Play y luego reconocer la gráfica.",
    ],
  },
  mundoHoy: [
    {
      id: "gaming",
      imagen: "assets/mundo/gaming.jpg",
      titulo: "Cuando el juego “tira lag”",
      gancho: "Escúchalo como paquetes, no como magia",
      texto: "La imagen se ve fluida, pero la red manda trozos. Si un trozo llega tarde, el personaje salta. Eso es una señal discreta con retraso.",
      audio: { id: "discreta", etiqueta: "Oír paquetes (clics)" },
    },
    {
      id: "edm",
      imagen: "assets/mundo/musica.jpg",
      titulo: "Una nota que no se mueve",
      gancho: "440 Hz = el “La” de afinación",
      texto: "Pulsa Play. Ese silbido estable es una sinusoide. En el parcial se escribe cos(2π·440·t). No hace falta saber inglés de productor: es un tono puro.",
      audio: { id: "tono440", etiqueta: "Oír La 440 Hz" },
    },
    {
      id: "streaming",
      imagen: "assets/mundo/stream.jpg",
      titulo: "En vivo no se puede adivinar",
      gancho: "El futuro del video aún no existe",
      texto: "En una llamada, el programa solo usa lo que ya llegó. Si pide el segundo que viene, se congela. Eso se llama sistema causal.",
      audio: { id: "causal", etiqueta: "Oír eco (llegó tarde)" },
    },
    {
      id: "creadores",
      imagen: "assets/mundo/edicion.jpg",
      titulo: "Mover un clip en el video",
      gancho: "El mismo efecto, más tarde",
      texto: "Arrastras un corte dos segundos a la derecha. El filtro sigue igual: solo se desplazó en el tiempo. Eso es invariancia.",
      audio: { id: "invariante", etiqueta: "Oír el mismo beep, después" },
    },
    {
      id: "red",
      imagen: "assets/mundo/movil.jpg",
      titulo: "Música en el celular",
      gancho: "Onda invisible, oído concreto",
      texto: "La antena recibe una onda que no oyes. El teléfono la convierte en muestras y sale el tema por el auricular. Misma idea: continua → discreta.",
      audio: { id: "continua", etiqueta: "Oír tono continuo" },
    },
    {
      id: "gpu",
      imagen: "assets/mundo/pc.jpg",
      titulo: "Cuando enciendes el PC",
      gancho: "Empieza fuerte y se apaga",
      texto: "Un ventilador o un beep al boot no se quedan igual: suben y se amortiguan. Eso es una exponencial. En el módulo 2 la vas a ver en la gráfica.",
      audio: { id: "decay", etiqueta: "Oír tono que se apaga" },
    },
  ],
};

const unsplash = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const FOTOS = {
  hero: {
    remote: unsplash("1650530415027-dc9199f473ec", 1600),
    local: "assets/hero-lab.jpg",
    alt: "Banco de electrónica con osciloscopio, multímetro y placa de pruebas",
  },
  exam: {
    remote: unsplash("1518770660439-4636190af475", 900),
    local: "assets/mundo/pc.jpg",
    alt: "Placa de circuito impreso",
  },
  identify: {
    remote: unsplash("1527167151437-87cf28fb6b38", 900),
    local: "assets/modulos/sine.jpg",
    alt: "Pantalla de un osciloscopio",
  },
  m01: { remote: unsplash("1603048588665-791ca8aea617"), local: "assets/mundo/musica.jpg", alt: "Vinilo bajo la aguja" },
  m02: { remote: unsplash("1508186736123-44a5fcb36f9f"), local: "assets/modulos/sine.jpg", alt: "Cuerdas de guitarra eléctrica" },
  m03: { remote: unsplash("1459749411175-04bf5292ceea"), local: "assets/modulos/click.jpg", alt: "Público en un concierto" },
  m04: { remote: unsplash("1632582204758-5ac65783517a"), local: "assets/mundo/edicion.jpg", alt: "Monitores de estudio y pistas" },
  m05: { remote: unsplash("1766055483759-181ee5dbd1d2"), local: "assets/mundo/musica.jpg", alt: "Mesa de mezclas" },
  m06: { remote: unsplash("1519892300165-cb5542fb47c7"), local: "assets/modulos/click.jpg", alt: "Batería y baquetas" },
  m07: { remote: unsplash("1513224502586-d1e602410265"), local: "assets/modulos/sine.jpg", alt: "Monitor de constantes vitales" },
  m08: { remote: unsplash("1788813447781-e3bde4d302d1"), local: "assets/mundo/musica.jpg", alt: "Clavijero de guitarra" },
  m09: { remote: unsplash("1761251947432-0ad734f43697"), local: "assets/mundo/pc.jpg", alt: "Suelo tras un sismo (referencia)" },
  m10: { remote: unsplash("1511203438670-49f8ea8441c6"), local: "assets/mundo/musica.jpg", alt: "Pedales de guitarra" },
  m11: { remote: unsplash("1598488035139-bdbb2231ce04"), local: "assets/mundo/edicion.jpg", alt: "Estudio de grabación" },
  m12: { remote: unsplash("1467932268859-422ba9924d04"), local: "assets/mundo/movil.jpg", alt: "Antenas de radio" },
};

const FUERA = ["Transformada de Fourier y de Laplace completas", "Filtrado avanzado", "Código MATLAB", "USB y buses digitales"];

const PRACTICA = {
  m01: {
    etiqueta: "Oír la diferencia",
    titulo: "Continua contra muestreada",
    texto: "Play 1: un tono que no se corta (x(t)). Play 2: el mismo tono a pedacitos (x[n]). Si mezclas las dos notaciones en el examen, es como decir que un video a 1 fps es “la misma película”.",
    imagen: "assets/mundo/musica.jpg",
    medio: "continua",
    audios: [
      { id: "continua", etiqueta: "Play: tono continuo" },
      { id: "discreta", etiqueta: "Play: tono a golpes" },
    ],
    lab: {
      titulo: "Del vinilo al MP3",
      historia:
        "El surco de un disco sigue la onda sin cortes: continua. Un MP3 solo guarda fotos del sonido a intervalos fijos: discreta. Cuantas más muestras por segundo, más se parece al original.",
      prueba: "Baja las muestras por segundo y compara cómo suena el mismo acorde.",
    },
  },
  m02: {
    etiqueta: "Oír la fórmula",
    titulo: "Esto es 440 Hz",
    texto: "Pulsa Play. Lo que oyes es cos(2π·440·t) durante un segundo. Abajo puedes mover la fase: el oído casi no cambia, la gráfica sí se corre. Por eso el curso insiste en φ.",
    imagen: "assets/modulos/sine.jpg",
    medio: "coseno",
    audios: [{ id: "tono440", etiqueta: "Play: La 440 Hz" }],
    lab: {
      titulo: "La cuerda de una guitarra",
      historia:
        "Al pulsar una cuerda vibra como una sinusoide (la nota) y el volumen cae como una exponencial. Juntas: e^(−t/τ)·cos(ωt).",
      prueba: "Pulsa la cuerda con distintos valores de τ.",
    },
  },
  m03: {
    etiqueta: "Oír un golpe y un encendido",
    titulo: "Impulso frente a escalón",
    texto: "El clic es un golpe casi instantáneo (idea de δ). El segundo botón espera y luego deja el tono encendido (idea de u(t)). Uno pega; el otro se queda.",
    imagen: "assets/modulos/click.jpg",
    medio: "escalon",
    audios: [
      { id: "impulso", etiqueta: "Play: clic (impulso)" },
      { id: "escalon", etiqueta: "Play: se enciende y queda" },
    ],
    lab: {
      titulo: "Una palmada en una sala",
      historia:
        "Una palmada es lo más parecido a un impulso δ(t). Los técnicos aplauden en un teatro y graban el eco: esa grabación es la respuesta al impulso de la sala. Encender la luz es un escalón u(t).",
      prueba: "Elige una sala y escucha cómo responde a la misma palmada.",
    },
  },
  m04: {
    etiqueta: "Oír un retraso",
    titulo: "La misma nota, más tarde",
    texto: "Oyes un beep y su eco. Eso es x(t) y luego x(t − t₀). En video es arrastrar el clip; en red es ping.",
    imagen: "assets/mundo/edicion.jpg",
    medio: "escalon",
    audios: [{ id: "eco", etiqueta: "Play: beep + eco" }],
    lab: {
      titulo: "Dos altavoces desfasados",
      historia:
        "Dos altavoces tocan la misma nota, uno un poco retrasado. Lo que oyes es la suma. A 180° se anulan: es el truco de los auriculares con cancelación de ruido.",
      prueba: "Mueve el desfase hasta 180° y pulsa «Los dos juntos».",
    },
  },
  m05: {
    etiqueta: "Oír dos formas",
    titulo: "Misma altura, distinta forma",
    texto: "Un tono senoidal es simétrico (par en coseno). Si distorsionas, aparecen extraños. El curso llama par/impar a esa simetría en el papel.",
    imagen: "assets/modulos/sine.jpg",
    medio: "coseno",
    audios: [
      { id: "tono440", etiqueta: "Play: seno limpio" },
      { id: "distorsion", etiqueta: "Play: seno sucio" },
    ],
    lab: {
      titulo: "Una canción al revés",
      historia:
        "Reproducir al revés es x(−t). Si la señal es par, suena igual. Una nota de piano no es par: ataque brusco y luego se apaga.",
      prueba: "Escucha normal y al revés, y mira si las curvas coinciden.",
    },
  },
  m06: {
    etiqueta: "Oír cómo se apaga",
    titulo: "Empieza fuerte y muere",
    texto: "Eso es C e^{at} con a negativo. Una cuerda, un beep de BIOS, un LED que se apaga: misma idea. La gráfica del módulo lo dibuja.",
    imagen: "assets/mundo/pc.jpg",
    medio: "exp",
    audios: [{ id: "decay", etiqueta: "Play: tono que se apaga" }],
    lab: {
      titulo: "Un golpe de tambor, partido en dos",
      historia:
        "El golpe no es par ni impar, pero se escribe como suma de una parte par y una impar, aunque esas partes por separado no existan en un tambor real.",
      prueba: "Escucha cada parte y el golpe original.",
    },
  },
  m07: {
    etiqueta: "Oír un ciclo que se repite",
    titulo: "Si se repite, hay periodo T",
    texto: "Un tono estable se oye “igual otra vez”. T es cuánto tarda en volver a empezar. 440 Hz significa 440 repeticiones por segundo.",
    imagen: "assets/modulos/sine.jpg",
    medio: "coseno",
    audios: [{ id: "tono440", etiqueta: "Play: se repite 440 veces/s" }],
    lab: {
      titulo: "El monitor del hospital y las notas",
      historia:
        "El ECG de un corazón sano se repite en cada latido: periódico. En música, una onda que se repite cientos de veces por segundo es una nota.",
      prueba: "Cambia las pulsaciones. Compara una nota con ruido.",
    },
  },
  m08: {
    etiqueta: "Oír un metrónomo",
    titulo: "Golpes a intervalo fijo",
    texto: "Esto no es una nota larga: son pulsos cada T. Un loop de batería y un tren de impulsos del curso son la misma idea: se repite el patrón mínimo.",
    imagen: "assets/modulos/click.jpg",
    medio: "coseno",
    audios: [{ id: "tren", etiqueta: "Play: pulsos periódicos" }],
    lab: {
      titulo: "Afinar una guitarra por los batidos",
      historia:
        "Si dos cuerdas casi iguales suenan a la vez (440 y 443 Hz), el volumen sube y baja: batidos. El ritmo es la diferencia de frecuencias.",
      prueba: "Acerca la segunda cuerda a 440 Hz hasta que el batido desaparezca.",
    },
  },
  m09: {
    etiqueta: "Oír el retraso inevitable",
    titulo: "No hay audio del futuro",
    texto: "El eco llega después, nunca antes. Un filtro “en vivo” (llamada, juego) solo puede usar lo ya ocurrido. Eso es causalidad.",
    imagen: "assets/mundo/stream.jpg",
    medio: "escalon",
    audios: [{ id: "causal", etiqueta: "Play: llega tarde a propósito" }],
    lab: {
      titulo: "Un terremoto: ondas P y S",
      historia:
        "La onda P llega antes que la S. El sismógrafo no se mueve antes: es causal. Esa diferencia de tiempos da la distancia y la alerta.",
      prueba: "Elige la distancia y simula el sismo (con sonido).",
    },
  },
  m10: {
    etiqueta: "Oír lineal contra roto",
    titulo: "Subir volumen vs romper el tono",
    texto: "Play 1: seno suave (lineal). Play 2: el mismo seno aplastado (no lineal). El segundo añade sonidos que no pediste: por eso y = x² no es lineal.",
    imagen: "assets/mundo/musica.jpg",
    medio: "coseno",
    audios: [
      { id: "lineal", etiqueta: "Play: ganancia limpia" },
      { id: "distorsion", etiqueta: "Play: distorsión" },
    ],
    lab: {
      titulo: "El amplificador de una guitarra",
      historia:
        "Un ampli limpio es casi lineal: el doble de fuerte, el doble de salida. Un pedal de distorsión recorta la onda a propósito: sonido del rock, no lineal.",
      prueba: "Sube la ganancia en los dos modos y compara.",
    },
  },
  m11: {
    etiqueta: "Oír el mismo sistema tarde",
    titulo: "Mismo beep, desplazado",
    texto: "Si el aparato no cambia con el tiempo, mandar la nota más tarde solo retrasa la salida. Eso es invariancia.",
    imagen: "assets/mundo/edicion.jpg",
    medio: "coseno",
    audios: [{ id: "invariante", etiqueta: "Play: ahora y medio segundo después" }],
    lab: {
      titulo: "Un eco frente a un volumen que baja",
      historia:
        "Una cueva devuelve el eco igual si gritas ahora o dentro de un minuto: invariante. Un fundido trata distinto el principio y el final: variante en el tiempo.",
      prueba: "Cambia el instante en que tocas la nota.",
    },
  },
  m12: {
    etiqueta: "Oír dos notas que no se pisan",
    titulo: "440 Hz y su octava",
    texto: "Primero un tono, luego otro al doble de frecuencia. En el curso, senos/cosenos en un periodo “no se mezclan” al integrar: producto interno cero. Aquí lo oyes como dos alturas distintas.",
    imagen: "assets/mundo/movil.jpg",
    medio: "coseno",
    audios: [{ id: "ortogonal", etiqueta: "Play: 440 Hz y 880 Hz" }],
    lab: {
      titulo: "Sintonizar una emisora de radio",
      historia:
        "Muchas emisoras comparten el aire. La radio multiplica por un seno de la frecuencia del dial y promedia: producto interno. Las demás dan cero: son ortogonales.",
      prueba: "Mueve el dial a 300, 500 u 800 Hz y entre medias.",
    },
  },
};

const MODULOS = [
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

const EXAMEN = [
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

const IDENTIFICAR = [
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
globalThis.ContenidoAS = { META, MODULOS, EXAMEN, IDENTIFICAR, LANDING, PRACTICA, FOTOS, FUERA };
})();
