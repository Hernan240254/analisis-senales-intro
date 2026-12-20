/** Cálculos fijos — la UI no inventa resultados de quiz. */

function muestrearCos(omega, phi, tMin, tMax, n = 200) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = tMin + ((tMax - tMin) * i) / n;
    pts.push({ t, y: Math.cos(omega * t + phi) });
  }
  return pts;
}

function muestrearExp(a, C, tMin, tMax, n = 160) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = tMin + ((tMax - tMin) * i) / n;
    const y = C * Math.exp(a * t);
    if (Number.isFinite(y) && y < 1e6) pts.push({ t, y });
  }
  return pts;
}

function muestrearAmortiguada(a, omega, tMin, tMax, n = 200) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = tMin + ((tMax - tMin) * i) / n;
    pts.push({ t, y: Math.exp(-a * t) * Math.cos(omega * t) });
  }
  return pts;
}

function muestrearSinc(tMin, tMax, n = 240) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = tMin + ((tMax - tMin) * i) / n;
    const y = t === 0 ? 1 : Math.sin(t) / t;
    pts.push({ t, y });
  }
  return pts;
}

function muestrearEscalon(tMin, tMax, n = 80) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = tMin + ((tMax - tMin) * i) / n;
    pts.push({ t, y: t >= 0 ? 1 : 0 });
  }
  return pts;
}

function muestrearHorquilla(tMin, tMax, invertir, n = 80) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = tMin + ((tMax - tMin) * i) / n;
    const y = invertir ? -Math.abs(t) : Math.abs(t);
    pts.push({ t, y: Math.max(-1, Math.min(1, y)) });
  }
  return pts;
}

function periodoDesdeOmega(omega) {
  return (2 * Math.PI) / omega;
}

function frecuenciaDesdeOmega(omega) {
  return omega / (2 * Math.PI);
}

/** x(t)=A cos(ωt): ω=100π → f=50 Hz */
function parseCosFreq(omega) {
  return frecuenciaDesdeOmega(omega);
}
globalThis.MotorAS = { muestrearCos, muestrearExp, muestrearAmortiguada, muestrearSinc, muestrearEscalon, muestrearHorquilla, periodoDesdeOmega, frecuenciaDesdeOmega, parseCosFreq };
