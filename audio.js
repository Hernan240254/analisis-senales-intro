(function () {
  "use strict";

  let ctx = null;
  const activos = [];

  function ac() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!ctx) ctx = new C();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function cortar() {
    const ahora = ctx ? ctx.currentTime : 0;
    while (activos.length) {
      const n = activos.pop();
      try {
        n.stop(ahora);
      } catch {
        /* ya parado */
      }
    }
  }

  function envGain(a, t0, dur, peak) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(a.destination);
    return g;
  }

  function tono({ f = 440, dur = 1.1, type = "sine", peak = 0.11 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    const o = a.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(envGain(a, t0, dur, peak));
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    activos.push(o);
    return true;
  }

  function dosTonos({ f1 = 440, f2 = 554, dur = 1.2 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    [f1, f2].forEach((f, i) => {
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start(t0 + (i === 1 ? 0.35 : 0));
      o.stop(t0 + dur + 0.05);
      activos.push(o);
    });
    return true;
  }

  function discreta({ n = 10, f = 440, gap = 0.12 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    for (let i = 0; i < n; i++) {
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = a.createGain();
      const t = t0 + i * gap;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.06);
      activos.push(o);
    }
    return true;
  }

  function impulso() {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * 0.004), a.sampleRate);
    const d = buf.getChannelData(0);
    d[0] = 0.9;
    d[1] = -0.4;
    const s = a.createBufferSource();
    s.buffer = buf;
    const g = a.createGain();
    g.gain.value = 0.35;
    s.connect(g);
    g.connect(a.destination);
    s.start(t0);
    activos.push(s);
    return true;
  }

  function escalon({ f = 330, dur = 1.4 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime + 0.35;
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.12, t0 + 0.008);
    g.gain.setValueAtTime(0.12, t0 + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.05);
    o.connect(g);
    g.connect(a.destination);
    o.start(a.currentTime);
    o.stop(t0 + dur + 0.08);
    activos.push(o);
    return true;
  }

  function eco({ f = 392, delay = 0.28 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    function beep(t, peak) {
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.22);
      activos.push(o);
    }
    beep(t0, 0.14);
    beep(t0 + delay, 0.07);
    return true;
  }

  function decay({ f = 523, tau = 0.45 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0.18, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tau * 4);
    o.connect(g);
    g.connect(a.destination);
    o.start(t0);
    o.stop(t0 + tau * 4 + 0.05);
    activos.push(o);
    return true;
  }

  function tren({ n = 8, T = 0.18, f = 880 } = {}) {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    for (let i = 0; i < n; i++) {
      const o = a.createOscillator();
      o.frequency.value = f;
      o.type = "square";
      const g = a.createGain();
      const t = t0 + i * T;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.05);
      activos.push(o);
    }
    return true;
  }

  function distorsion() {
    const a = ac();
    if (!a) return false;
    cortar();
    const t0 = a.currentTime;
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.value = 220;
    const sh = a.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i / 128) - 1;
      curve[i] = Math.tanh(x * 6);
    }
    sh.curve = curve;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
    o.connect(sh);
    sh.connect(g);
    g.connect(a.destination);
    o.start(t0);
    o.stop(t0 + 1.15);
    activos.push(o);
    return true;
  }

  function lineal() {
    return tono({ f: 220, dur: 1.1, type: "sine", peak: 0.11 });
  }

  const DEMOS = {
    continua: () => tono({ f: 440, dur: 1.2 }),
    discreta: () => discreta({}),
    tono440: () => tono({ f: 440, dur: 1.2 }),
    fase: () => tono({ f: 440, dur: 0.9, type: "sine" }),
    impulso: () => impulso(),
    escalon: () => escalon({}),
    eco: () => eco({}),
    decay: () => decay({}),
    periodo: () => tono({ f: 60 * 4, dur: 1.4 }),
    tren: () => tren({}),
    causal: () => eco({ delay: 0.4 }),
    lineal: () => lineal(),
    distorsion: () => distorsion(),
    invariante: () => eco({ f: 349, delay: 0.5 }),
    ortogonal: () => dosTonos({ f1: 440, f2: 880, dur: 1.4 }),
  };

  function reproducir(id) {
    const fn = DEMOS[id];
    if (!fn) return { ok: false, error: "Demo no definida." };
    if (!ac()) return { ok: false, error: "Este navegador no permite audio." };
    fn();
    return { ok: true };
  }

  /** Reproduce x(t) muestra a muestra (laboratorio Nubbo). */
  function playSignal(x, seconds) {
    const a = ac();
    if (!a) return false;
    cortar();
    const sr = a.sampleRate;
    const n = Math.floor(sr * seconds);
    const buf = a.createBuffer(1, n, sr);
    const d = buf.getChannelData(0);
    const fade = Math.floor(sr * 0.01);
    for (let i = 0; i < n; i++) {
      let v = x(i / sr);
      if (!Number.isFinite(v)) v = 0;
      if (i < fade) v *= i / fade;
      if (i > n - fade) v *= (n - i) / fade;
      d[i] = Math.max(-1, Math.min(1, v));
    }
    const src = a.createBufferSource();
    src.buffer = buf;
    src.connect(a.destination);
    src.start();
    activos.push(src);
    return true;
  }

  globalThis.AudioAS = { reproducir, cortar, DEMOS, playSignal, ac };
})();