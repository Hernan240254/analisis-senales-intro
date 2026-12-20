function dibujarSerie(canvas, series, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = { l: 44, r: 16, t: 20, b: 32 };
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = opts.fondo || "#fffdf8";
  ctx.fillRect(0, 0, w, h);

  const all = series.flatMap((s) => s.pts);
  if (!all.length) return;
  let tMin = opts.tMin ?? Math.min(...all.map((p) => p.t));
  let tMax = opts.tMax ?? Math.max(...all.map((p) => p.t));
  let yMin = opts.yMin ?? Math.min(...all.map((p) => p.y));
  let yMax = opts.yMax ?? Math.max(...all.map((p) => p.y));
  if (yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  }
  const margen = (yMax - yMin) * 0.12;
  yMin -= margen;
  yMax += margen;

  const xPx = (t) => pad.l + ((t - tMin) / (tMax - tMin)) * plotW;
  const yPx = (y) => pad.t + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  ctx.strokeStyle = "#e7dcc8";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.l, pad.t);
  ctx.lineTo(pad.l, h - pad.b);
  ctx.lineTo(w - pad.r, h - pad.b);
  ctx.stroke();

  const y0 = yPx(0);
  if (y0 >= pad.t && y0 <= h - pad.b) {
    ctx.strokeStyle = "#d4c4a8";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.l, y0);
    ctx.lineTo(w - pad.r, y0);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const s of series) {
    ctx.strokeStyle = s.color || "#A54D2D";
    ctx.lineWidth = s.width || 2.5;
    if (s.dash) ctx.setLineDash(s.dash);
    ctx.beginPath();
    s.pts.forEach((p, i) => {
      const x = xPx(p.t);
      const y = yPx(p.y);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.fillStyle = "#6b5c54";
  ctx.font = "11px Outfit, sans-serif";
  ctx.fillText(opts.ejeX || "t", w - pad.r - 12, h - 10);
  ctx.fillText(opts.ejeY || "x(t)", 8, pad.t + 4);
}

function crearCanvas(contenedor, alto = 200) {
  contenedor.replaceChildren();
  const canvas = document.createElement("canvas");
  const ancho = contenedor.clientWidth || 360;
  canvas.width = ancho;
  canvas.height = alto;
  canvas.style.width = "100%";
  canvas.style.height = `${alto}px`;
  canvas.className = "canvas-senal";
  contenedor.append(canvas);
  return canvas;
}
globalThis.GraficosAS = { dibujarSerie, crearCanvas };
