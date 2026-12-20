const { META, MODULOS, EXAMEN, IDENTIFICAR, LANDING, PRACTICA, FOTOS, FUERA } = globalThis.ContenidoAS;
const Motor = globalThis.MotorAS;
const Graf = globalThis.GraficosAS;
const Auth = globalThis.AuthAS;
const Sonido = globalThis.AudioAS;
const Lab = globalThis.LabAS;

function foto(key, cls) {
  const f = FOTOS[key];
  if (!f) return "";
  const loc = esc(f.local).replace(/'/g, "\\'");
  return `<img class="${cls || ""}" src="${esc(f.remote)}" alt="${esc(f.alt)}" width="800" height="450" loading="lazy" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${loc}';}" />`;
}

const CLAVE_GUEST = "analisis-senales-v2";
const vista = document.getElementById("vista");
const nav = document.querySelectorAll("[data-nav]");

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function progKey() {
  const s = Auth.sesion();
  return s ? `analisis-senales-prog-${s.email}` : CLAVE_GUEST;
}

function prog() {
  try {
    return JSON.parse(localStorage.getItem(progKey()) || "{}");
  } catch {
    return {};
  }
}

function guardar(p) {
  localStorage.setItem(progKey(), JSON.stringify(p));
}

function resumenPasos() {
  const p = prog();
  let hechos = MODULOS.filter((m) => p.modulos?.[m.id]?.ok).length;
  if (p.examen?.ts) hechos += 1;
  if (p.identificar?.ts) hechos += 1;
  const total = MODULOS.length + 2;
  return { hechos, total, pct: Math.round((hechos / total) * 100) };
}

function pctCompletado() {
  return resumenPasos().pct;
}

function actualizarBarraAuth() {
  const ses = Auth.sesion();
  const reg = document.getElementById("nav-registro");
  const ent = document.getElementById("nav-entrar");
  const per = document.getElementById("nav-perfil");
  if (!reg) return;
  if (ses) {
    reg.hidden = true;
    ent.hidden = true;
    per.hidden = false;
    per.textContent = ses.nombre.split(/\s+/)[0] || "Perfil";
  } else {
    reg.hidden = false;
    ent.hidden = false;
    per.hidden = true;
  }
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
  const canvas = Graf.crearCanvas(contenedor, 210);
  let pts;
  switch (tipo) {
    case "continua": {
      const c = Motor.muestrearCos(2 * Math.PI, 0, 0, 1, 160);
      const d = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        d.push({ t, y: Math.cos(2 * Math.PI * t) });
      }
      Graf.dibujarSerie(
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
      Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearSinc(-12, 12), color: "#A54D2D" }], { tMin: -12, tMax: 12, yMin: -0.5, yMax: 1.1 });
      break;
    case "escalon":
      Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearEscalon(-1, 2), color: "#A54D2D" }], { tMin: -1, tMax: 2 });
      break;
    case "exp":
      Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearExp(-0.8, 1, 0, 4), color: "#A54D2D" }], { tMin: 0, tMax: 4, yMin: -0.2, yMax: 1.2 });
      break;
    case "horquilla":
      Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearHorquilla(-1, 1, false), color: "#A54D2D" }], { tMin: -1, tMax: 1 });
      break;
    case "antihorquilla":
      Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearHorquilla(-1, 1, true), color: "#A54D2D" }], { tMin: -1, tMax: 1 });
      break;
    default:
      Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearCos(2 * Math.PI, 0, 0, 2), color: "#A54D2D" }], { tMin: 0, tMax: 2 });
  }
  return canvas;
}

function montarInteractivoM02(root) {
  const estado = { phi: 0.35, a: -0.8 };
  const c1 = root.querySelector('[data-canvas="fase"]');
  const c2 = root.querySelector('[data-canvas="exp"]');
  const c3 = root.querySelector('[data-canvas="amort"]');

  function pintarFase() {
    const canvas = Graf.crearCanvas(c1, 160);
    const ref = Motor.muestrearCos(2 * Math.PI, 0, 0, 2 * Math.PI);
    const mov = Motor.muestrearCos(2 * Math.PI, estado.phi, 0, 2 * Math.PI);
    Graf.dibujarSerie(
      canvas,
      [
        { pts: ref, color: "#b8a99a", dash: [5, 5], width: 2 },
        { pts: mov, color: "#A54D2D", width: 2.5 },
      ],
      { tMin: 0, tMax: 2 * Math.PI, yMin: -1.2, yMax: 1.2 },
    );
  }
  function pintarExp() {
    const canvas = Graf.crearCanvas(c2, 160);
    Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearExp(estado.a, 1, 0, 5), color: "#A54D2D" }], { tMin: 0, tMax: 5 });
  }
  function pintarAmort() {
    const canvas = Graf.crearCanvas(c3, 160);
    Graf.dibujarSerie(canvas, [{ pts: Motor.muestrearAmortiguada(0.25, 3, 0, 12), color: "#A54D2D" }], { tMin: 0, tMax: 12, yMin: -1, yMax: 1 });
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

function botonesAudio(lista) {
  if (!lista?.length) return "";
  return `<div class="audio-bar">${lista
    .map(
      (a) =>
        `<button type="button" class="btn btn-play" data-audio="${esc(a.id)}"><span class="play-tri" aria-hidden="true"></span>${esc(a.etiqueta)}</button>`,
    )
    .join("")}</div>`;
}

function bloquePracticaHtml(id) {
  const pr = PRACTICA[id];
  if (!pr) return "";
  const img = pr.imagen
    ? `<figure class="media-fig"><img src="${esc(pr.imagen)}" alt="${esc(pr.titulo)}" loading="lazy" /></figure>`
    : "";
  return `
    <aside class="media-practica">
      <div class="media-practica-inner">
        ${img}
        <div class="media-copy">
          <p class="media-etq">${esc(pr.etiqueta)}</p>
          <h2 class="media-tit">${esc(pr.titulo)}</h2>
          <p class="media-txt">${esc(pr.texto)}</p>
          ${botonesAudio(pr.audios)}
        </div>
      </div>
      <p class="media-caption">La gráfica del tema (puedes mover sliders en el laboratorio de abajo):</p>
      <div class="media-plot" data-media-plot="${esc(pr.medio)}"></div>
    </aside>`;
}

function pintarLanding() {
  activarNav("inicio");
  actualizarBarraAuth();
  document.title = META.titulo;
  const { hechos, total, pct } = resumenPasos();
  const sig = primerPendiente();
  const p = prog();
  const ses = Auth.sesion();
  vista.innerHTML = `
    <section class="hero-nubbo graph-paper">
      <div class="landing-copy">
        <span class="pill">${esc(META.subtitulo)}</span>
        <h1>Análisis de señales <span class="marca-acento">— Intro</span></h1>
        <p class="lead">${esc(META.lead)}</p>
        <div class="hero-ctas">
          <a class="btn btn-prim" href="#modulo/${sig.id}">Continuar: módulo ${sig.n} →</a>
          <a class="btn btn-sec" href="#modulos">Ver módulos</a>
          ${ses ? "" : `<a class="btn btn-ghost" href="#registro">Crear cuenta</a>`}
        </div>
        <aside class="hero-tarjeta hero-tarjeta-inline">
          <p class="tarjeta-tit">Tu avance${ses ? ` · ${esc(ses.nombre.split(/\s+/)[0])}` : ""}</p>
          <p class="tarjeta-pct">${pct}%</p>
          <div class="barra"><span style="width:${pct}%"></span></div>
          <p class="tarjeta-sub">${hechos} de ${total} pasos</p>
        </aside>
        <p class="nota">${esc(META.aviso)}</p>
        ${
          globalThis.ConfigPublico?.fase === "prueba-exploratoria"
            ? `<p class="aviso-beta"><strong>Prueba abierta.</strong> <a href="#uso">Compartir o dejar opinión</a></p>`
            : ""
        }
      </div>
      <figure class="landing-visual landing-visual-bleed">
        ${foto("hero", "hero-foto")}
        <figcaption class="hero-leyenda">
          <strong>x(t) → sistema → y(t)</strong>
          <span>Lo que ves en el osciloscopio, explicado paso a paso.</span>
        </figcaption>
      </figure>
    </section>
    <section class="seccion bloque-motivo">
      <h2 class="seccion-tit">${esc(LANDING.paraQue.titulo)}</h2>
      <p class="mod-lead">${esc(LANDING.paraQue.lead)}</p>
      <ul class="lista-motivo">
        ${LANDING.paraQue.puntos.map((t) => `<li>${esc(t)}</li>`).join("")}
      </ul>
    </section>
    <section class="seccion bloque-mundo">
      <h2 class="seccion-tit">Señales en el mundo de hoy</h2>
      <p class="mod-lead">Fotos de situaciones reales y un botón Play: oyes el fenómeno y después le pones nombre de curso.</p>
      <div class="rejilla-mundo">
        ${LANDING.mundoHoy
          .map(
            (c) => `<article class="tarjeta-mundo">
          <figure class="tarjeta-mundo-img"><img src="${esc(c.imagen)}" alt="${esc(c.titulo)}" width="480" height="270" loading="lazy" /></figure>
          <div class="tarjeta-mundo-body">
            <p class="tarjeta-gancho">${esc(c.gancho)}</p>
            <h3>${esc(c.titulo)}</h3>
            <p>${esc(c.texto)}</p>
            ${c.audio ? botonesAudio([c.audio]) : ""}
          </div>
        </article>`,
          )
          .join("")}
      </div>
    </section>
    <section id="modulos" class="seccion">
      <h2 class="seccion-tit">Índice de módulos</h2>
      <p class="mod-lead">Síguelos en orden. Cada uno tiene foto, Play, laboratorio de la vida real, gráfica y preguntas.</p>
      <div class="rejilla-modulos rejilla-modulos-foto">
        ${MODULOS.map((m) => {
          const ok = p.modulos?.[m.id]?.ok;
          const pr = PRACTICA[m.id];
          return `<a class="tarjeta-mod tarjeta-mod-foto${ok ? " hecho" : ""}" href="#modulo/${m.id}">
            ${foto(m.id, "mod-foto")}
            <span class="mod-cuerpo">
              <span class="mod-num">${String(m.n).padStart(2, "0")}</span>
              <span class="mod-tit">${esc(m.titulo)}</span>
              <span class="mod-chip">${pr ? esc(pr.lab?.titulo || pr.etiqueta) : "Teoría"}</span>
              <span class="mod-estado">${ok ? "Completado" : "Pendiente"}</span>
            </span>
          </a>`;
        }).join("")}
      </div>
      <h2 class="seccion-tit seccion-tit-2">Para cerrar: ponte a prueba</h2>
      <div class="rejilla-final">
        <a class="tarjeta-final" href="#examen">
          ${foto("exam", "final-foto")}
          <span class="final-body">
            <strong>Examen de repaso</strong>
            <span>Preguntas de los 12 bloques. Al corregir ves en qué fallaste.</span>
            <span class="mod-chip">${EXAMEN.length} preguntas</span>
          </span>
        </a>
        <a class="tarjeta-final" href="#identificar">
          ${foto("identify", "final-foto")}
          <span class="final-body">
            <strong>Identificar la señal</strong>
            <span>Mira cada gráfica y di qué señal es. Entrena el ojo.</span>
            <span class="mod-chip">${IDENTIFICAR.length} gráficas</span>
          </span>
        </a>
      </div>
    </section>
    <section class="seccion bloque-fuera">
      <h2 class="seccion-tit">Fuera de alcance</h2>
      <p class="mod-lead">Esta introducción cubre el primer parcial. No incluye:</p>
      <ul class="chips-fuera">${FUERA.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="nota">El avance se guarda en este navegador.</p>
      <button type="button" class="btn btn-ghost" id="btn-reset">Borrar mi progreso</button>
    </section>`;
  document.getElementById("btn-reset")?.addEventListener("click", () => {
    if (confirm("¿Seguro que quieres borrar todo tu progreso? No se puede deshacer.")) {
      localStorage.removeItem(progKey());
      ir("#inicio");
    }
  });
}

function pintarRegistro() {
  activarNav("");
  actualizarBarraAuth();
  document.title = `Crear cuenta · ${META.titulo}`;
  vista.innerHTML = `
    <div class="auth-panel">
      <p class="miga"><a href="#inicio">← Inicio</a></p>
      <h1>Crear cuenta</h1>
      <p class="mod-lead">Tu progreso queda guardado en este equipo (sin servidor en la nube).</p>
      <form id="form-reg" class="form-auth">
        <label>Nombre <input name="nombre" required autocomplete="name" /></label>
        <label>Correo <input name="email" type="email" required autocomplete="email" /></label>
        <label>Contraseña <input name="clave" type="password" required minlength="4" autocomplete="new-password" /></label>
        <label>Repetir contraseña <input name="clave2" type="password" required autocomplete="new-password" /></label>
        <button type="submit" class="btn btn-prim">Registrarme</button>
        <p class="legal-check">Al crear la cuenta aceptas los <a href="#legal">términos y privacidad</a> (estudio local).</p>
        <p class="msg bad" id="reg-err" hidden></p>
      </form>
      <p class="auth-alt">¿Ya tienes cuenta? <a href="#entrar">Entrar</a></p>
    </div>`;
  document.getElementById("form-reg").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const res = Auth.registrar({
      nombre: f.nombre.value,
      email: f.email.value,
      clave: f.clave.value,
      clave2: f.clave2.value,
    });
    const err = document.getElementById("reg-err");
    if (!res.ok) {
      err.hidden = false;
      err.textContent = res.error;
      return;
    }
    const mail = f.email.value.trim().toLowerCase();
    const kUser = `analisis-senales-prog-${mail}`;
    if (!localStorage.getItem(kUser)) {
      const guest = localStorage.getItem(CLAVE_GUEST);
      if (guest) localStorage.setItem(kUser, guest);
    }
    ir("#perfil");
  });
}

function pintarEntrada() {
  activarNav("");
  actualizarBarraAuth();
  document.title = `Entrar · ${META.titulo}`;
  vista.innerHTML = `
    <div class="auth-panel">
      <p class="miga"><a href="#inicio">← Inicio</a></p>
      <h1>Entrar</h1>
      <form id="form-ent" class="form-auth">
        <label>Correo <input name="email" type="email" required autocomplete="email" /></label>
        <label>Contraseña <input name="clave" type="password" required autocomplete="current-password" /></label>
        <button type="submit" class="btn btn-prim">Entrar</button>
        <p class="msg bad" id="ent-err" hidden></p>
      </form>
      <p class="auth-alt">¿Primera vez? <a href="#registro">Crear cuenta</a></p>
    </div>`;
  document.getElementById("form-ent").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const res = Auth.entrar(f.email.value, f.clave.value);
    const err = document.getElementById("ent-err");
    if (!res.ok) {
      err.hidden = false;
      err.textContent = res.error;
      return;
    }
    ir("#inicio");
  });
}

function pintarPerfil() {
  const ses = Auth.sesion();
  if (!ses) {
    ir("#entrar");
    return;
  }
  activarNav("perfil");
  actualizarBarraAuth();
  const { hechos, total, pct } = resumenPasos();
  const p = prog();
  const mods = MODULOS.filter((m) => p.modulos?.[m.id]?.ok).length;
  document.title = `Perfil · ${META.titulo}`;
  vista.innerHTML = `
    <div class="auth-panel perfil-panel">
      <p class="miga"><a href="#inicio">← Inicio</a></p>
      <div class="perfil-cab">
        <div class="avatar" aria-hidden="true">${esc(ses.nombre.charAt(0).toUpperCase())}</div>
        <div>
          <h1>${esc(ses.nombre)}</h1>
          <p class="mod-lead">${esc(ses.email)}</p>
        </div>
      </div>
      <form id="form-perf" class="form-auth">
        <label>Nombre visible <input name="nombre" value="${esc(ses.nombre)}" required /></label>
        <button type="submit" class="btn btn-sec">Guardar nombre</button>
        <p class="msg ok" id="perf-ok" hidden>Perfil actualizado.</p>
      </form>
      <div class="perfil-stats">
        <div><span class="stat-num">${pct}%</span><span class="stat-lbl">Avance global</span></div>
        <div><span class="stat-num">${mods}/${MODULOS.length}</span><span class="stat-lbl">Módulos aprobados</span></div>
        <div><span class="stat-num">${hechos}/${total}</span><span class="stat-lbl">Pasos del recorrido</span></div>
      </div>
      ${p.examen ? `<p class="nota">Último examen: ${p.examen.bien}/15 correctas.</p>` : ""}
      <button type="button" class="btn btn-sec" id="btn-salir">Cerrar sesión</button>
    </div>`;
  document.getElementById("form-perf").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const res = Auth.actualizarPerfil({ nombre: ev.target.nombre.value });
    const ok = document.getElementById("perf-ok");
    if (res.ok) {
      ok.hidden = false;
      pintarPerfil();
    }
  });
  document.getElementById("btn-salir").addEventListener("click", () => {
    Auth.salir();
    ir("#inicio");
  });
}

function pintarModulo(id) {
  const m = MODULOS.find((x) => x.id === id);
  if (!m) {
    pintarLanding();
    return;
  }
  activarNav("modulos");
  actualizarBarraAuth();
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

  const lab = PRACTICA[m.id]?.lab;
  vista.innerHTML = `
    <nav class="miga"><a href="#inicio">← Inicio</a> · Módulo ${m.n} de ${MODULOS.length}</nav>
    <header class="mod-cab">
      <p class="pill">Módulo ${m.n} de ${MODULOS.length}</p>
      <h1>${esc(m.titulo)}</h1>
      <p class="mod-lead">${esc(m.lead)}</p>
      <figure class="mod-banner">${foto(m.id, "mod-banner-img")}</figure>
    </header>
    ${bloquePracticaHtml(m.id)}
    ${m.cuerpo.map((p) => `<p class="cuerpo">${esc(p)}</p>`).join("")}
    ${bloqueInter}
    ${
      lab
        ? `<section class="lab-vida">
      <p class="media-etq">Ejemplo de la vida real · con sonido (laboratorio Nubbo)</p>
      <h2 class="media-tit">${esc(lab.titulo)}</h2>
      <p class="media-txt">${esc(lab.historia)}</p>
      <p class="nota">${esc(lab.prueba)}</p>
      <div id="lab-nubbo"></div>
    </section>`
        : ""
    }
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

  Lab.montar(m.id, document.getElementById("lab-nubbo"));
  const mediaPlot = vista.querySelector("[data-media-plot]");
  if (mediaPlot) {
    const tipo = mediaPlot.dataset.mediaPlot;
    montarEstatico(mediaPlot, tipo === "coseno" ? "coseno" : tipo);
  }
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
  actualizarBarraAuth();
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
  actualizarBarraAuth();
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
        const todas = IDENTIFICAR.every((it) => {
          const sel = vista.querySelector(`input[name="${it.id}"]:checked`);
          return sel && sel.value === it.correcta;
        });
        if (todas) {
          const pr = prog();
          pr.identificar = { ts: Date.now() };
          guardar(pr);
        }
      });
    });
  });
}

function enrutar() {
  const parts = ruta();
  const head = parts[0];
  if (head === "registro") {
    pintarRegistro();
    return;
  }
  if (head === "entrar") {
    pintarEntrada();
    return;
  }
  if (head === "perfil") {
    pintarPerfil();
    return;
  }
  if (head === "legal") {
    pintarLegal();
    return;
  }
  if (head === "inicio" || head === "modulos" || head === "") {
    pintarLanding();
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
  if (head === "uso") {
    pintarUso();
    return;
  }
  pintarLanding();
}

function pintarLegal() {
  activarNav("");
  actualizarBarraAuth();
  document.title = `Términos · ${META.titulo}`;
  vista.innerHTML = `
    <h1>Términos y privacidad (estudio)</h1>
    <div class="bloque">
      <p>Resumen: laboratorio didáctico; no es curso oficial ni asesoría profesional.</p>
      <h2>Datos</h2>
      <p>Nombre, correo y contraseña hasheada en <code>localStorage</code> de este navegador. Sin servidor propio.</p>
      <h2>Contenido e imágenes</h2>
      <p>Texto original y fórmulas de enseñanza estándar. Fotos bajo licencia Unsplash (detalle en <code>docs/LICENCIAS-IMAGENES.md</code> del proyecto).</p>
      <h2>Opiniones</h2>
      <p>El formulario Google es voluntario y lo regula Google.</p>
      <p><a href="#registro">Crear cuenta</a> · <a href="#uso">Uso</a></p>
    </div>`;
}

function pintarUso() {
  activarNav("uso");
  actualizarBarraAuth();
  document.title = "Uso y compartir · Análisis de señales";
  const C = globalThis.ConfigPublico || {};
  const base = C.urlPublica || "https://hernan240254.github.io/analisis-senales-intro/";
  const utm = C.enlaceConUtm || ((m) => `${base}?utm_medium=${m}`);
  const form = C.formularioOpinion;
  vista.innerHTML = `
    <h1>Uso y compartir</h1>
    <div class="bloque">
      <p>Material de estudio para el primer contacto con señales. No sustituye el curso oficial ni la cátedra.</p>
      <p><strong>Crear cuenta / Entrar</strong> (opcional) guarda tu avance <strong>solo en este navegador</strong>. <a href="#legal">Términos y privacidad</a>.</p>
      <h2>Enlace del curso</h2>
      <p><strong><a href="${base}" target="_blank" rel="noopener">${base}</a></strong></p>
      <p class="cuerpo muted">En el móvil: menú del navegador → <strong>Añadir a pantalla de inicio</strong>.</p>
    </div>
    <div class="bloque prueba-publica">
      <h2>Prueba abierta</h2>
      <p class="cuerpo">Laboratorio web gratuito: módulos, gráficos y autoevaluación. Estamos midiendo si merece ampliarse.</p>
      <h3 class="mod-h3">Compartir</h3>
      <ul class="lista-enlaces">
        <li><strong>WhatsApp:</strong> <a href="${utm("whatsapp")}" target="_blank" rel="noopener">${utm("whatsapp")}</a></li>
        <li><strong>LinkedIn:</strong> <a href="${utm("linkedin")}" target="_blank" rel="noopener">${utm("linkedin")}</a></li>
        <li><strong>Correo:</strong> <a href="${utm("email")}" target="_blank" rel="noopener">${utm("email")}</a></li>
      </ul>
      <h3 class="mod-h3">Tu opinión (2 minutos)</h3>
      ${
        form
          ? `<p class="cuerpo"><a class="btn btn-prim" href="${form}" target="_blank" rel="noopener">Dejar mi opinión</a></p><p class="muted">Indica en el comentario que probaste <strong>Análisis de señales — Intro</strong>.</p>`
          : `<p class="cuerpo">Formulario de opinión en preparación.</p>`
      }
    </div>
  `;
}

/** Navegación por hash fiable (file:// y clics repetidos en la misma ruta). */
function ir(hash) {
  const dest = hash.startsWith("#") ? hash : `#${hash}`;
  if (location.hash === dest) enrutar();
  else location.hash = dest.slice(1);
}

function clicAudio(ev) {
  const btn = ev.target.closest("[data-audio]");
  if (!btn) return;
  ev.preventDefault();
  ev.stopPropagation();
  const res = Sonido.reproducir(btn.dataset.audio);
  if (!res.ok) {
    btn.classList.add("play-error");
    btn.title = res.error;
  }
}

function clicNav(ev) {
  if (ev.target.closest("[data-audio]")) return;
  const a = ev.target.closest("a[href^=\"#\"]");
  if (!a) return;
  const raw = a.getAttribute("href");
  if (!raw || raw === "#") return;
  let mismoDoc = true;
  try {
    mismoDoc = new URL(a.href, location.href).pathname === location.pathname;
  } catch {
    mismoDoc = true;
  }
  if (!mismoDoc) return;
  ev.preventDefault();
  ir(raw);
}

window.addEventListener("hashchange", enrutar);
window.addEventListener("popstate", enrutar);
document.addEventListener("click", clicAudio);
document.addEventListener("click", clicNav);
window.addEventListener("resize", () => {
  const parts = ruta();
  if (parts[0] === "modulo" && parts[1]) pintarModulo(parts[1]);
});
enrutar();