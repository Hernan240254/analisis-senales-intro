(function () {
  "use strict";
  const PI = Math.PI;
  const play = (x, s) => globalThis.AudioAS.playSignal(x, s);

  function noise(t) {
    const s = Math.sin(Math.floor(t * 48000) * 12.9898 + 78.233) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  }

  function fmt(n, d = 1) {
    return n.toFixed(d).replace(".", ",");
  }

  function mini(canvas, curves, x0, x1, y0, y1) {
    if (!canvas) return;
    const w = (canvas.width = canvas.clientWidth || 520);
    const h = (canvas.height = 160);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(0, 0, w, h);
    const sx = (t) => 12 + ((t - x0) / (x1 - x0)) * (w - 24);
    const sy = (v) => 10 + ((y1 - v) / (y1 - y0)) * (h - 24);
    ctx.strokeStyle = "#e7dcc8";
    ctx.beginPath();
    ctx.moveTo(12, sy(0));
    ctx.lineTo(w - 12, sy(0));
    ctx.stroke();
    curves.forEach((c) => {
      ctx.beginPath();
      ctx.strokeStyle = c.color || "#a54d2d";
      ctx.lineWidth = c.w || 2;
      ctx.setLineDash(c.dash ? [5, 4] : []);
      const n = 280;
      for (let i = 0; i <= n; i++) {
        const t = x0 + ((x1 - x0) * i) / n;
        const y = c.f(t);
        if (!Number.isFinite(y)) continue;
        const X = sx(t);
        const Y = sy(y);
        i === 0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }

  function el(html) {
    const d = document.createElement("div");
    d.className = "lab-demo";
    d.innerHTML = html;
    return d;
  }

  const labs = {
    m01(root) {
      const RATES = [500, 1000, 2000, 4000, 8000, 44100];
      const chord = (t) => (Math.sin(2 * PI * 262 * t) + Math.sin(2 * PI * 330 * t) + Math.sin(2 * PI * 392 * t)) / 3;
      const box = el(`
        <canvas></canvas>
        <p class="slider-label">Muestras por segundo: <strong>2000</strong></p>
        <input type="range" min="0" max="5" step="1" value="2" />
        <div class="audio-bar">
          <button type="button" class="btn btn-play" data-k="orig"><span class="play-tri"></span>Original (vinilo)</button>
          <button type="button" class="btn btn-play" data-k="held"><span class="play-tri"></span>Grabado a esa tasa</button>
        </div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const cv = box.querySelector("canvas");
      const sl = box.querySelector("input");
      const strong = box.querySelector("strong");
      const out = box.querySelector(".lab-readout");
      const draw = () => {
        const fs = RATES[+sl.value];
        strong.textContent = fs.toLocaleString("es");
        const held = (t) => chord(Math.floor(t * fs) / fs);
        mini(cv, [{ f: chord, color: "#8a8172", dash: true }, { f: held, color: "#a54d2d" }], 0, 0.012, -1.2, 1.2);
        out.textContent =
          fs < 1000
            ? "Casi irreconocible: faltan muestras."
            : fs < 4000
              ? "Suena áspero, como un juguete viejo."
              : fs < 8000
                ? "Se entiende, pero suena apagado."
                : fs < 44100
                  ? "Calidad de llamada telefónica."
                  : "Calidad de CD: no notas diferencia.";
      };
      sl.addEventListener("input", draw);
      box.querySelector("[data-k=orig]").addEventListener("click", () => play((t) => 0.6 * chord(t), 2));
      box.querySelector("[data-k=held]").addEventListener("click", () => {
        const fs = RATES[+sl.value];
        play((t) => 0.6 * chord(Math.floor(t * fs) / fs), 2);
      });
      draw();
    },
    m02(root) {
      const box = el(`
        <svg viewBox="0 0 600 90" class="lab-svg" aria-hidden="true"><rect x="8" y="20" width="14" height="50" rx="3" fill="#8a8172"/><rect x="578" y="20" width="14" height="50" rx="3" fill="#8a8172"/><path id="cuerda" d="M22,45 Q300,45 578,45" stroke="#a54d2d" stroke-width="3" fill="none"/></svg>
        <canvas></canvas>
        <p class="slider-label">Duración τ: <strong>0,8 s</strong></p>
        <input type="range" min="0.1" max="2" step="0.1" value="0.8" />
        <div class="audio-bar"><button type="button" class="btn btn-play" data-k="pluck"><span class="play-tri"></span>Pulsar la cuerda</button></div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const sl = box.querySelector("input");
      const cv = box.querySelector("canvas");
      const path = box.querySelector("#cuerda");
      const strong = box.querySelector("strong");
      const out = box.querySelector(".lab-readout");
      const draw = (amp = 0) => {
        const tau = +sl.value;
        strong.textContent = `${fmt(tau)} s`;
        const env = (x) => Math.exp(-x / tau);
        mini(cv, [{ f: (x) => env(x) * Math.cos(2 * PI * 5 * x), color: "#a54d2d" }, { f: env, color: "#6b7c3f", dash: true }, { f: (x) => -env(x), color: "#6b7c3f", dash: true }], 0, 3, -1.15, 1.15);
        path.setAttribute("d", `M22,45 Q300,${45 + amp} 578,45`);
        out.textContent =
          tau < 0.4 ? "τ pequeño: cuerda apagada con la palma." : tau < 1.2 ? "τ medio: guitarra de nailon." : "τ grande: cuerda de acero, suena más rato. La nota no cambia: solo se apaga más lento.";
      };
      sl.addEventListener("input", () => draw(0));
      box.querySelector("[data-k=pluck]").addEventListener("click", () => {
        const tau = +sl.value;
        play((t) => (0.7 * Math.exp(-t / tau) * (Math.sin(2 * PI * 196 * t) + 0.5 * Math.sin(2 * PI * 392 * t))) / 1.5, 3);
        const t0 = performance.now();
        const tick = (now) => {
          const t = (now - t0) / 1000;
          if (t > 3) {
            draw(0);
            return;
          }
          draw(26 * Math.exp(-t / tau) * Math.cos(2 * PI * 7 * t));
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      draw(0);
    },
    m03(root) {
      const ROOMS = { armario: 0.04, aula: 0.3, catedral: 1.4 };
      const box = el(`
        <div class="audio-bar">
          <button type="button" class="btn btn-sec" data-r="armario">Armario</button>
          <button type="button" class="btn btn-sec" data-r="aula">Aula</button>
          <button type="button" class="btn btn-sec" data-r="catedral">Catedral</button>
        </div>
        <canvas></canvas>
        <div class="audio-bar">
          <button type="button" class="btn btn-play" data-k="clap"><span class="play-tri"></span>Solo la palmada</button>
          <button type="button" class="btn btn-play" data-k="room"><span class="play-tri"></span>Palmada en la sala</button>
        </div>
        <p class="lab-readout"></p>`);
      root.append(box);
      let room = "aula";
      const cv = box.querySelector("canvas");
      const out = box.querySelector(".lab-readout");
      const h = (t) => (t <= 0 ? 0 : 0.5 * noise(t) * Math.exp(-t / ROOMS[room]));
      const clap = (t) => (t >= 0.05 && t < 0.0503 ? 1 : 0);
      const draw = () => {
        mini(cv, [{ f: h, color: "#a54d2d" }], -0.1, 3, -0.6, 1.15);
        out.textContent =
          room === "armario" ? "La ropa absorbe: apenas hay eco." : room === "aula" ? "Eco corto." : "Eco que tarda segundos.";
      };
      box.querySelectorAll("[data-r]").forEach((b) =>
        b.addEventListener("click", () => {
          room = b.dataset.r;
          draw();
        }),
      );
      box.querySelector("[data-k=clap]").addEventListener("click", () => play(clap, 0.4));
      box.querySelector("[data-k=room]").addEventListener("click", () => play((t) => clap(t) + h(t - 0.05), 3.2));
      draw();
    },
    m04(root) {
      const box = el(`
        <canvas></canvas>
        <p class="slider-label">Desfase φ: <strong>90°</strong></p>
        <input type="range" min="0" max="360" step="5" value="90" />
        <div class="barra"><span id="vol-bar" style="width:70%"></span></div>
        <div class="audio-bar">
          <button type="button" class="btn btn-play" data-k="one"><span class="play-tri"></span>Un altavoz</button>
          <button type="button" class="btn btn-play" data-k="two"><span class="play-tri"></span>Los dos juntos</button>
        </div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const sl = box.querySelector("input");
      const cv = box.querySelector("canvas");
      const bar = box.querySelector("#vol-bar");
      const strong = box.querySelector("strong");
      const out = box.querySelector(".lab-readout");
      const draw = () => {
        const deg = +sl.value;
        const phi = (deg * PI) / 180;
        strong.textContent = `${deg}°`;
        const a = (t) => Math.sin(2 * PI * t);
        const b = (t) => Math.sin(2 * PI * t + phi);
        mini(cv, [{ f: a, color: "#8a8172", dash: true }, { f: b, color: "#6b7c3f", dash: true }, { f: (t) => a(t) + b(t), color: "#a54d2d", w: 3 }], 0, 2, -2.2, 2.2);
        const amp = Math.abs(2 * Math.cos(phi / 2));
        bar.style.width = `${(amp / 2) * 100}%`;
        out.textContent = amp > 1.9 ? "Interferencia constructiva: el doble de amplitud." : amp < 0.1 ? "Destructiva: se anulan. No oyes casi nada." : "Se suman solo en parte.";
      };
      sl.addEventListener("input", draw);
      box.querySelector("[data-k=one]").addEventListener("click", () => play((t) => 0.4 * Math.sin(2 * PI * 220 * t), 2));
      box.querySelector("[data-k=two]").addEventListener("click", () => {
        const phi = (+sl.value * PI) / 180;
        play((t) => 0.4 * (Math.sin(2 * PI * 220 * t) + Math.sin(2 * PI * 220 * t + phi)), 2);
      });
      draw();
    },
    m05(root) {
      const box = el(`
        <div class="audio-bar">
          <button type="button" class="btn btn-sec" data-s="piano">Nota de piano</button>
          <button type="button" class="btn btn-sec" data-s="campana">Campana</button>
        </div>
        <canvas></canvas>
        <div class="audio-bar">
          <button type="button" class="btn btn-play" data-k="n"><span class="play-tri"></span>Normal</button>
          <button type="button" class="btn btn-play" data-k="r"><span class="play-tri"></span>Al revés</button>
        </div>
        <p class="lab-readout"></p>`);
      root.append(box);
      let shape = "piano";
      const env = {
        campana: (t) => Math.exp(-((t / 0.3) ** 2)),
        piano: (t) => (t >= -0.8 ? Math.exp(-(t + 0.8) / 0.35) : 0),
      };
      const tone = (t) => (Math.sin(2 * PI * 330 * t) + 0.4 * Math.sin(2 * PI * 660 * t)) / 1.4;
      const cv = box.querySelector("canvas");
      const out = box.querySelector(".lab-readout");
      const draw = () => {
        const e = env[shape];
        mini(cv, [{ f: e, color: "#a54d2d" }, { f: (t) => e(-t), color: "#6b7c3f", dash: true }], -1, 1, -0.1, 1.15);
        out.textContent = shape === "piano" ? "El piano no es par: al revés suena distinto." : "La campana es par: suena igual al revés.";
      };
      box.querySelectorAll("[data-s]").forEach((b) =>
        b.addEventListener("click", () => {
          shape = b.dataset.s;
          draw();
        }),
      );
      box.querySelector("[data-k=n]").addEventListener("click", () => play((t) => 0.6 * env[shape](t - 1) * tone(t), 2));
      box.querySelector("[data-k=r]").addEventListener("click", () => play((t) => 0.6 * env[shape](1 - t) * tone(t), 2));
      draw();
    },
    m06(root) {
      const tau = 0.25;
      const x = (t) => (t >= 0 ? Math.exp(-t / tau) : 0);
      const xp = (t) => 0.5 * Math.exp(-Math.abs(t) / tau);
      const xi = (t) => 0.5 * Math.sign(t) * Math.exp(-Math.abs(t) / tau);
      const drum = (t) => Math.sin(2 * PI * 140 * t) + 0.3 * noise(t);
      const box = el(`
        <canvas></canvas>
        <div class="audio-bar">
          <button type="button" class="btn btn-play" data-k="x"><span class="play-tri"></span>Golpe original</button>
          <button type="button" class="btn btn-play" data-k="p"><span class="play-tri"></span>Parte par</button>
          <button type="button" class="btn btn-play" data-k="i"><span class="play-tri"></span>Parte impar</button>
        </div>
        <p class="lab-readout">Al sumar par e impar, antes del golpe se cancelan y después se refuerzan: vuelve el golpe.</p>`);
      root.append(box);
      mini(box.querySelector("canvas"), [{ f: x, color: "#a54d2d", w: 3 }, { f: xp, color: "#6b7c3f", dash: true }, { f: xi, color: "#8a8172", dash: true }], -1, 1, -0.65, 1.15);
      const go = (e) => play((t) => 0.7 * e(t - 1) * drum(t), 2);
      box.querySelector("[data-k=x]").addEventListener("click", () => go(x));
      box.querySelector("[data-k=p]").addEventListener("click", () => go(xp));
      box.querySelector("[data-k=i]").addEventListener("click", () => go(xi));
    },
    m07(root) {
      const box = el(`
        <canvas></canvas>
        <p class="slider-label">Pulsaciones: <strong>70 lpm</strong></p>
        <input type="range" min="40" max="180" step="5" value="70" />
        <div class="audio-bar">
          <button type="button" class="btn btn-play" data-k="beep"><span class="play-tri"></span>Pitidos del monitor</button>
          <button type="button" class="btn btn-play" data-k="nota"><span class="play-tri"></span>Una nota (periódica)</button>
          <button type="button" class="btn btn-play" data-k="ruido"><span class="play-tri"></span>Ruido (no periódico)</button>
        </div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const sl = box.querySelector("input");
      const cv = box.querySelector("canvas");
      const out = box.querySelector(".lab-readout");
      const strong = box.querySelector("strong");
      const mod = (a, b) => ((a % b) + b) % b;
      function ecg(t, T) {
        const k = Math.min(1, T / 0.8);
        const l = mod(t, T);
        const g = (c, w, a) => a * Math.exp(-(((l - c * k) / (w * k)) ** 2));
        return g(0.1, 0.03, 0.15) + g(0.2, 0.012, -0.12) + g(0.23, 0.014, 1) + g(0.26, 0.012, -0.25) + g(0.48, 0.05, 0.3);
      }
      const draw = () => {
        const bpm = +sl.value;
        const T = 60 / bpm;
        strong.textContent = `${bpm} lpm`;
        mini(cv, [{ f: (t) => ecg(t, T), color: "#6b7c3f", w: 2.4 }], 0, 4, -0.4, 1.15);
        out.textContent = `El latido se repite cada T = ${fmt(T, 2)} s. Frecuencia ${fmt(1 / T, 2)} Hz.`;
      };
      sl.addEventListener("input", draw);
      box.querySelector("[data-k=beep]").addEventListener("click", () => {
        const T = 60 / +sl.value;
        play((t) => {
          const l = mod(t, T) - 0.23;
          return l >= 0 && l < 0.09 ? 0.4 * Math.sin(2 * PI * 880 * t) : 0;
        }, 4);
      });
      box.querySelector("[data-k=nota]").addEventListener("click", () => play((t) => 0.3 * (2 * mod(t * 220, 1) - 1), 1.5));
      box.querySelector("[data-k=ruido]").addEventListener("click", () => play((t) => 0.25 * noise(t), 1.5));
      draw();
    },
    m08(root) {
      const box = el(`
        <canvas></canvas>
        <p class="slider-label">Segunda cuerda: <strong>443 Hz</strong></p>
        <input type="range" min="436" max="444" step="0.5" value="443" />
        <div class="audio-bar"><button type="button" class="btn btn-play" data-k="two"><span class="play-tri"></span>Tocar las dos cuerdas</button></div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const sl = box.querySelector("input");
      const cv = box.querySelector("canvas");
      const out = box.querySelector(".lab-readout");
      const strong = box.querySelector("strong");
      const draw = () => {
        const f2 = +sl.value;
        const df = Math.abs(f2 - 440);
        strong.textContent = `${fmt(f2, 1)} Hz`;
        mini(cv, [{ f: (t) => 2 * Math.cos(PI * df * t) * Math.cos(2 * PI * 18 * t), color: "#a54d2d" }, { f: (t) => 2 * Math.abs(Math.cos(PI * df * t)), color: "#6b7c3f", dash: true }], 0, 2, -2.2, 2.2);
        out.textContent = df === 0 ? "¡Afinada! El batido desapareció." : `Oyes ${fmt(df)} batidos por segundo. Gira la clavija hasta que desaparezcan.`;
      };
      sl.addEventListener("input", draw);
      box.querySelector("[data-k=two]").addEventListener("click", () => {
        const f2 = +sl.value;
        play((t) => 0.35 * (Math.sin(2 * PI * 440 * t) + Math.sin(2 * PI * f2 * t)), 4);
      });
      draw();
    },
    m09(root) {
      const box = el(`
        <p class="slider-label">Distancia al foco: <strong>120 km</strong></p>
        <input type="range" min="30" max="300" step="10" value="120" />
        <div class="audio-bar"><button type="button" class="btn btn-play" data-k="q"><span class="play-tri"></span>Simular el terremoto</button></div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const sl = box.querySelector("input");
      const out = box.querySelector(".lab-readout");
      const strong = box.querySelector("strong");
      const upd = () => {
        const d = +sl.value;
        const tp = d / 6;
        const ts = d / 3.5;
        strong.textContent = `${d} km`;
        out.textContent = `La P llega a los ${fmt(tp)} s y la S a los ${fmt(ts)} s. Antes, el sismógrafo marca cero: es causal. S−P = ${fmt(ts - tp)} s.`;
      };
      sl.addEventListener("input", upd);
      box.querySelector("[data-k=q]").addEventListener("click", () => {
        const d = +sl.value;
        const tp = d / 6;
        const ts = d / 3.5;
        const end = ts + 8;
        play((t) => {
          const u = (t / 4) * end;
          const pEnv = u < tp ? 0 : 0.3 * Math.exp(-(u - tp) / 6);
          const sEnv = u < ts ? 0 : Math.exp(-(u - ts) / 6);
          return 0.4 * pEnv * noise(t) + 0.6 * sEnv * Math.sin(2 * PI * 55 * t);
        }, 4);
      });
      upd();
    },
    m10(root) {
      const riff = (t) => 0.5 * (Math.sin(2 * PI * 110 * t) + Math.sin(2 * PI * 165 * t));
      const box = el(`
        <div class="audio-bar">
          <button type="button" class="btn btn-sec" data-m="limpio">Ampli limpio</button>
          <button type="button" class="btn btn-sec" data-m="dist">Pedal distorsión</button>
        </div>
        <canvas></canvas>
        <p class="slider-label">Ganancia: <strong>× 4</strong></p>
        <input type="range" min="0.5" max="8" step="0.5" value="4" />
        <div class="audio-bar"><button type="button" class="btn btn-play" data-k="g"><span class="play-tri"></span>Escuchar la guitarra</button></div>
        <p class="lab-readout"></p>`);
      root.append(box);
      let mode = "dist";
      const sl = box.querySelector("input");
      const cv = box.querySelector("canvas");
      const out = box.querySelector(".lab-readout");
      const strong = box.querySelector("strong");
      const draw = () => {
        const g = +sl.value;
        strong.textContent = `× ${fmt(g)}`;
        const L = 1.5;
        const outf = (t) => (mode === "limpio" ? g * riff(t) : L * Math.tanh((g * riff(t)) / L));
        mini(cv, [{ f: (t) => g * riff(t), color: "#8a8172", dash: true }, { f: outf, color: "#a54d2d", w: 3 }], 0, 2 / 55, -g - 0.4, g + 0.4);
        out.textContent = mode === "limpio" ? "Lineal: suena igual, solo más fuerte." : "El recorte crea frecuencias nuevas: sonido sucio.";
      };
      sl.addEventListener("input", draw);
      box.querySelectorAll("[data-m]").forEach((b) =>
        b.addEventListener("click", () => {
          mode = b.dataset.m;
          draw();
        }),
      );
      box.querySelector("[data-k=g]").addEventListener("click", () => {
        const g = +sl.value;
        const L = 1.5;
        play((t) => (mode === "limpio" ? (0.9 * g * riff(t)) / 8 : 0.5 * Math.tanh((g * riff(t)) / L)), 2);
      });
      draw();
    },
    m11(root) {
      const note = (t) => (t >= 0 ? Math.exp(-t / 0.12) * Math.sin(2 * PI * 523 * t) : 0);
      const box = el(`
        <div class="audio-bar">
          <button type="button" class="btn btn-sec" data-s="eco">Cueva (eco)</button>
          <button type="button" class="btn btn-sec" data-s="fade">Fundido</button>
        </div>
        <p class="slider-label">Momento del grito t₀: <strong>1,2 s</strong></p>
        <input type="range" min="0.2" max="2.4" step="0.1" value="1.2" />
        <div class="audio-bar"><button type="button" class="btn btn-play" data-k="p"><span class="play-tri"></span>Gritar ahora</button></div>
        <p class="lab-readout"></p>`);
      root.append(box);
      let sys = "eco";
      const sl = box.querySelector("input");
      const out = box.querySelector(".lab-readout");
      const strong = box.querySelector("strong");
      const upd = () => {
        strong.textContent = `${fmt(+sl.value)} s`;
        out.textContent = sys === "eco" ? "El eco llega igual de tarde, da igual cuándo grites: invariante." : "El fundido trata distinto el principio y el final: variante.";
      };
      sl.addEventListener("input", upd);
      box.querySelectorAll("[data-s]").forEach((b) =>
        b.addEventListener("click", () => {
          sys = b.dataset.s;
          upd();
        }),
      );
      box.querySelector("[data-k=p]").addEventListener("click", () => {
        const t0 = +sl.value;
        if (sys === "eco") play((t) => 0.5 * (note(t - t0) + 0.55 * note(t - t0 - 0.3)), 3);
        else play((t) => 0.5 * Math.max(0, 1 - t / 3) * note(t - t0), 3);
      });
      upd();
    },
    m12(root) {
      const box = el(`
        <p class="slider-label">Dial: <strong>500 Hz</strong></p>
        <input type="range" min="200" max="900" step="10" value="500" />
        <div class="audio-bar"><button type="button" class="btn btn-play" data-k="tune"><span class="play-tri"></span>Escuchar sintonía</button></div>
        <p class="lab-readout"></p>`);
      root.append(box);
      const sl = box.querySelector("input");
      const out = box.querySelector(".lab-readout");
      const strong = box.querySelector("strong");
      const stations = [300, 500, 800];
      const mix = (t) => 0.25 * Math.sin(2 * PI * 300 * t) + 0.25 * Math.sin(2 * PI * 500 * t) + 0.25 * Math.sin(2 * PI * 800 * t);
      const upd = () => {
        const f = +sl.value;
        strong.textContent = `${f} Hz`;
        const near = stations.find((s) => Math.abs(s - f) < 25);
        out.textContent = near ? `Cerca de ${near} Hz: esa emisora se oye. Las otras se cancelan (ortogonales).` : "Entre emisoras: casi silencio. El producto interno da ~0.";
      };
      sl.addEventListener("input", upd);
      box.querySelector("[data-k=tune]").addEventListener("click", () => {
        const f = +sl.value;
        play((t) => mix(t) * Math.sin(2 * PI * f * t) * 1.6, 2.2);
      });
      upd();
    },
  };

  function montar(id, elRoot) {
    if (!elRoot) return;
    elRoot.replaceChildren();
    labs[id]?.(elRoot);
  }

  globalThis.LabAS = { montar };
})();
