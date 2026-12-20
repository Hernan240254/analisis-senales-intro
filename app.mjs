import { META, MODULOS, EXAMEN, IDENTIFICAR } from "./contenido.mjs";
import * as Motor from "./motor.mjs";
import { crearCanvas, dibujarSerie } from "./graficos.mjs";

const CLAVE = "analisis-senales-v2";
const vista = document.getElementById("vista");
const nav = document.querySelectorAll("[data-nav]");

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function prog() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) || "{}");
  } catch {
    return {};
  }
}

function guardar(p) {
  localStorage.setItem(CLAVE, JSON.stringify(p));
}

function pctCompletado() {
  const p = prog();
  const done = MODULOS.filter((m) => p.modulos?.[m.id]?.ok).length;
  return Math.round((done / MODULOS.length) * 100);
}

function primerPendiente() {
  const p = prog();
  return MODULOS.find((m) => !p.modulos?.[m.id]?.ok) || MODULOS[0];
}

function marcarModulo(id, ok) {
  const p = prog();
  p.modulos = p.modulos || {};
  p.modulos[id] = { ok: !!ok, ts: Date.now() };
  guardar(p);
}

function activarNav(ruta) {
  nav.forEach((a) => {
    a.classList.toggle("activo", a.dataset.nav === ruta);
  });
}

function ruta() {
  const h = location.hash.replace(/^#\/?/, "") || "inicio";
  return h.split("/");
}

function montarEstatico(contenedor, tipo) {
  const canvas = crearCanvas(contenedor, 210);
  let pts;
  switch (tipo) {
    case "continua": {
      const c = Motor.muestrearCos(2 * Math.PI, 0, 0, 1, 160);
      const d = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        d.push({ t, y: Math.cos(2 * Math.PI * t) });
      }
      dibujarSerie(
        canvas,
        [
          { pts: c, color: "#A54D2D", width: 2 },
          { pts: d, color: "#4B2C20", dash: [6, 4], width: 2 },
        ],
        { tMin: 0, tMax: 1, yMin: -1.2, yMax: 1.2 },
      );
      break;
    }
    case "sinc":
      dibujarSerie(canvas, [{ pts: Motor.muestrearSinc(-12, 12), color: "#A54D2D" }], { tMin: -12, tMax: 12, yMin: -0.5, yMax: 1.1 });
      break;
    case "escalon":
      dibujarSerie(canvas, [{ pts: Motor.muestrearEscalon(-1, 2), color: "#A54D2D" }], { tMin: -1, tMax: 2 });
      break;
    case "exp":
      dibujarSerie(canvas, [{ pts: Motor.muestrearExp(-0.8, 1, 0, 4), color: "#A54D2D" }], { tMin: 0, tMax: 4, yMin: -0.2, yMax: 1.2 });
      break;
    case "horquilla":
      dibujarSerie(canvas, [{ pts: Motor.muestrearHorquilla(-1, 1, false), color: "#A54D2D" }], { tMin: -1, tMax: 1 });
      break;
    case "antihorquilla":
      dibujarSerie(canvas, [{ pts: Motor.muestrearHorquilla(-1, 1, true), color: "#A54D2D" }], { tMin: -1, tMax: 1 });
      break;
    default:
      dibujarSerie(canvas, [{ pts: Motor.muestrearCos(2 * Math.PI, 0, 0, 2), color: "#A54D2D" }], { tMin: 0, tMax: 2 });
  }
  return canvas;
}

function montarInteractivoM02(root) {
  const estado = { phi: 0.35, a: -0.8 };
  const c1 = root.querySelector('[data-canvas="fase"]');
  const c2 = root.querySelector('[data-canvas="exp"]');
  const c3 = root.querySelector('[data-canvas="amort"]');

  function pintarFase() {
    const canvas = crearCanvas(c1, 160);
    const ref = Motor.muestrearCos(2 * Math.PI, 0, 0, 2 * Math.PI);
    const mov = Motor.muestrearCos(2 * Math.PI, estado.phi, 0, 2 * Math.PI);
    dibujarSerie(
      canvas,
      [
        { pts: ref, color: "#b8a99a", dash: [5, 5], width: 2 },
        { pts: mov, color: "#A54D2D", width: 2.5 },
      ],
      { tMin: 0, tMax: 2 * Math.PI, yMin: -1.2, yMax: 1.2 },
    );
  }
  function pintarExp() {
    const canvas = crearCanvas(c2, 160);
    dibujarSerie(canvas, [{ pts: Motor.muestrearExp(estado.a, 1, 0, 5), color: "#A54D2D" }], { tMin: 0, tMax: 5 });
  }
  function pintarAmort() {
    const canvas = crearCanvas(c3, 160);
    dibujarSerie(canvas, [{ pts: Motor.muestrearAmortiguada(0.25, 3, 0, 12), color: "#A54D2D" }], { tMin: 0, tMax: 12, yMin: -1, yMax: 1 });
  }

  root.querySelector("#sl-fase")?.addEventListener("input", (ev) => {
    estado.phi = Number(ev.target.value);
    root.querySelector("#val-fase").textContent = estado.phi.toFixed(2);
    pintarFase();
  });
  root.querySelector("#sl-a")?.addEventListener("input", (ev) => {
    estado.a = Number(ev.target.value);
    root.querySelector("#val-a").textContent = estado.a.toFixed(2);
    pintarExp();
  });
  pintarFase();
  pintarExp();
  pintarAmort();
}

function pintarInicio() {
  activarNav("inicio");
  document.title = META.titulo;
  const pct = pctCompletado();
  const sig = primerPendiente();
  const p = prog();
  vista.innerHTML = `
    <section class="hero">
      <div class="hero-texto">
        <p class="etiqueta">Primer parcial · 12 módulos</p>
        <h1>${esc(META.titulo)}</h1>
        <p class="lead">${esc(META.lead)}</p>
        <div class="hero-ctas">
          <a class="btn btn-prim" href="#modulo/${sig.id}">Continuar: módulo ${sig.n} →</a>
          <a class="btn btn-sec" href="#modulos">Ver módulos</a>
        </div>
        <p class="nota">${esc(META.aviso)}</p>
      </div>
      <aside class="hero-tarjeta">
        <p class="tarjeta-tit">Tu avance</p>
        <p class="tarjeta-pct">${pct}%</p>
        <div class="barra"><span style="width:${pct}%"></span></div>
      </aside>
    </section>
    <section id="modulos" class="seccion">
      <h2 class="seccion-tit">Índice de módulos</h2>
      <div class="rejilla-modulos">
        ${MODULOS.map((m) => {
          const ok = p.modulos?.[m.id]?.ok;
          return `<a class="tarjeta-mod${ok ? " hecho" : ""}" href="#modulo/${m.id}">
            <span class="mod-num">${String(m.n).padStart(2, "0")}</span>
            <span class="mod-tit">${esc(m.titulo)}</span>
            <span class="mod-estado">${ok ? "Completado" : "Pendiente"}</span>
          </a>`;
        }).join("")}
      </div>
    </section>`;
}

function pintarModulo(id) {
  const m = MODULOS.find((x) => x.id === id);
  if (!m) {
    pintarInicio();
    return;
  }
  activarNav("modulos");
  document.title = `${m.titulo} · ${META.titulo}`;
  const bloqueInter =
    m.interactivo === "m02"
      ? `
      <div class="lab-bloques" data-inter="m02">
        <article class="lab-card">
          <h3>Sinusoide</h3>
          <p class="formula">x(t) = A cos(ω₀ t + φ)</p>
          <p class="slider-label">Fase φ: <strong id="val-fase">0.35</strong> rad</p>
          <input type="range" id="sl-fase" min="0" max="0.8" step="0.02" value="0.35" />
          <div class="plot" data-canvas="fase"></div>
        </article>
        <article class="lab-card">
          <h3>Exponencial real</h3>
          <p class="formula">x(t) = C e^{at}</p>
          <p class="slider-label">a: <strong id="val-a">-0.80</strong></p>
          <input type="range" id="sl-a" min="-1.2" max="0.6" step="0.05" value="-0.8" />
          <div class="plot" data-canvas="exp"></div>
        </article>
        <article class="lab-card">
          <h3>Sinusoide amortiguada</h3>
          <p class="formula">x(t) = e^{−at} cos(ω₀ t)</p>
          <div class="plot" data-canvas="amort"></div>
        </article>
      </div>`
      : `<div class="plot plot-unico" data-plot="${m.grafico || "coseno"}"></div>`;

  vista.innerHTML = `
    <nav class="miga"><a href="#inicio">← Inicio</a> · Módulo ${m.n} de ${MODULOS.length}</nav>
    <header class="mod-cab">
      <h1>${esc(m.titulo)}</h1>
      <p class="mod-lead">${esc(m.lead)}</p>
    </header>
    ${m.cuerpo.map((p) => `<p class="cuerpo">${esc(p)}</p>`).join("")}
    ${bloqueInter}
    <section class="quiz">
      <h2>Comprueba lo que aprendiste</h2>
      <div id="quiz-caja"></div>
      <button type="button" class="btn btn-prim" id="btn-quiz">Comprobar</button>
      <p id="quiz-msg" class="msg" hidden></p>
    </section>
    <nav class="mod-nav">
      ${m.n > 1 ? `<a href="#modulo/${MODULOS[m.n - 2].id}">← Anterior</a>` : "<span></span>"}
      ${m.n < 12 ? `<a class="btn btn-sec" href="#modulo/${MODULOS[m.n].id}">Siguiente →</a>` : `<a class="btn btn-sec" href="#examen">Examen final →</a>`}
    </nav>`;

  const interRoot = vista.querySelector("[data-inter='m02']");
  if (interRoot) montarInteractivoM02(interRoot);
  else {
    const plot = vista.querySelector("[data-plot]");
    if (plot) montarEstatico(plot, plot.dataset.plot === "coseno" ? "coseno" : plot.dataset.plot);
  }

  const caja = document.getElementById("quiz-caja");
  if (caja) {
    caja.className = "quiz-caja";
    m.preguntas.forEach((q, qi) => {
      const f = document.createElement("fieldset");
      f.innerHTML = `<legend>${qi + 1}. ${esc(q.texto)}</legend>
        ${q.opciones
          .map(
            (o) => `<label class="opc"><input type="radio" name="${q.id}" value="${o.id}" /> ${esc(o.texto)}</label>`,
          )
          .join("")}`;
      caja.append(f);
    });
  }

  document.getElementById("btn-quiz")?.addEventListener("click", () => {
    let bien = 0;
    const partes = [];
    for (const q of m.preguntas) {
      const sel = vista.querySelector(`input[name="${q.id}"]:checked`);
      const ok = sel && sel.value === q.correcta;
      if (ok) bien += 1;
      partes.push(`${ok ? "✓" : "✗"} ${q.feedback}`);
    }
    const msg = document.getElementById("quiz-msg");
    const paso = bien === m.preguntas.length;
    if (paso) marcarModulo(m.id, true);
    msg.hidden = false;
    msg.className = paso ? "msg ok" : "msg bad";
    msg.innerHTML = `<strong>${bien}/${m.preguntas.length}</strong><br/>${partes.map(esc).join("<br/>")}`;
  });
}

function pintarExamen() {
  activarNav("examen");
  document.title = `Examen · ${META.titulo}`;
  vista.innerHTML = `
    <nav class="miga"><a href="#inicio">← Inicio</a></nav>
    <h1>Examen de repaso</h1>
    <p class="mod-lead">15 preguntas · clave fija</p>
    <form id="form-ex" class="quiz-caja"></form>
    <button type="submit" form="form-ex" class="btn btn-prim">Calificar</button>
    <p id="ex-msg" class="msg" hidden></p>`;
  const form = document.getElementById("form-ex");
  EXAMEN.forEach((q, i) => {
    const f = document.createElement("fieldset");
    f.innerHTML = `<legend>${i + 1}. ${esc(q.texto)}</legend>
      ${q.opciones
        .map(
          (o) => `<label class="opc"><input type="radio" name="${q.id}" value="${o.id}" required /> ${esc(o.texto)}</label>`,
        )
        .join("")}`;
    form.append(f);
  });
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    let bien = 0;
    for (const q of EXAMEN) {
      const sel = form.querySelector(`input[name="${q.id}"]:checked`);
      if (sel?.value === q.correcta) bien += 1;
    }
    const msg = document.getElementById("ex-msg");
    msg.hidden = false;
    msg.className = bien >= 12 ? "msg ok" : "msg bad";
    msg.textContent = `${bien}/15 correctas`;
    const p = prog();
    p.examen = { bien, ts: Date.now() };
    guardar(p);
  });
}

function pintarIdentificar() {
  activarNav("identificar");
  document.title = `Identificar · ${META.titulo}`;
  vista.innerHTML = `
    <nav class="miga"><a href="#inicio">← Inicio</a></nav>
    <h1>Identificar la señal</h1>
    <p class="mod-lead">Elige y recibe feedback al momento.</p>
    <div class="rejilla-id" id="rej-id"></div>`;
  const rej = document.getElementById("rej-id");
  if (rej) rej.className = "rejilla-id";
  IDENTIFICAR.forEach((item, i) => {
    const art = document.createElement("article");
    art.className = "id-card";
    art.innerHTML = `
      <p class="id-num">Gráfica ${i + 1}</p>
      <div class="plot" data-g="${item.grafico}"></div>
      <p><strong>${esc(item.pregunta)}</strong></p>
      ${item.opciones
        .map(
          (o) => `<label class="opc"><input type="radio" name="${item.id}" value="${o.id}" /> ${esc(o.texto)}</label>`,
        )
        .join("")}
      <p class="id-fb" hidden></p>`;
    rej.append(art);
    montarEstatico(art.querySelector(".plot"), item.grafico);
    art.querySelectorAll(`input[name="${item.id}"]`).forEach((inp) => {
      inp.addEventListener("change", () => {
        const ok = inp.value === item.correcta;
        const fb = art.querySelector(".id-fb");
        fb.hidden = false;
        fb.className = ok ? "id-fb ok" : "id-fb bad";
        fb.textContent = ok ? `¡Correcto! ${item.feedback}` : `No. ${item.feedback}`;
      });
    });
  });
}

function enrutar() {
  const parts = ruta();
  const head = parts[0];
  if (head === "inicio" || head === "modulos") {
    pintarInicio();
    if (head === "modulos") {
      requestAnimationFrame(() => document.getElementById("modulos")?.scrollIntoView({ behavior: "smooth" }));
    }
    return;
  }
  if (head === "modulo" && parts[1]) {
    pintarModulo(parts[1]);
    return;
  }
  if (head === "examen") {
    pintarExamen();
    return;
  }
  if (head === "identificar") {
    pintarIdentificar();
    return;
  }
  pintarInicio();
}

window.addEventListener("hashchange", enrutar);
window.addEventListener("resize", () => {
  const parts = ruta();
  if (parts[0] === "modulo" && parts[1]) pintarModulo(parts[1]);
});
enrutar();