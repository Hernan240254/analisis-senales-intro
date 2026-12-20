(function () {
  "use strict";

  const CUENTAS = "analisis-senales-cuentas-v1";
  const SESION = "analisis-senales-sesion-v1";

  function leerCuentas() {
    try {
      return JSON.parse(localStorage.getItem(CUENTAS) || "{}");
    } catch {
      return {};
    }
  }

  function guardarCuentas(obj) {
    localStorage.setItem(CUENTAS, JSON.stringify(obj));
  }

  function hashClave(email, clave) {
    const s = `${String(email).trim().toLowerCase()}|${clave}`;
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
    return `h${(h >>> 0).toString(16)}`;
  }

  function sesion() {
    try {
      const s = JSON.parse(localStorage.getItem(SESION) || "null");
      if (!s?.email) return null;
      const cuentas = leerCuentas();
      if (!cuentas[s.email]) {
        localStorage.removeItem(SESION);
        return null;
      }
      return { email: s.email, ...cuentas[s.email] };
    } catch {
      return null;
    }
  }

  function registrar({ nombre, email, clave, clave2 }) {
    const mail = String(email || "")
      .trim()
      .toLowerCase();
    const nom = String(nombre || "").trim();
    if (!nom || nom.length < 2) return { ok: false, error: "Escribe tu nombre (mínimo 2 caracteres)." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return { ok: false, error: "Correo no válido." };
    if (!clave || clave.length < 4) return { ok: false, error: "La contraseña debe tener al menos 4 caracteres." };
    if (clave !== clave2) return { ok: false, error: "Las contraseñas no coinciden." };
    const cuentas = leerCuentas();
    if (cuentas[mail]) return { ok: false, error: "Ya existe una cuenta con ese correo." };
    cuentas[mail] = {
      nombre: nom,
      hash: hashClave(mail, clave),
      creado: Date.now(),
    };
    guardarCuentas(cuentas);
    localStorage.setItem(SESION, JSON.stringify({ email: mail }));
    return { ok: true };
  }

  function entrar(email, clave) {
    const mail = String(email || "")
      .trim()
      .toLowerCase();
    const cuentas = leerCuentas();
    const cuenta = cuentas[mail];
    if (!cuenta || cuenta.hash !== hashClave(mail, clave)) {
      return { ok: false, error: "Correo o contraseña incorrectos." };
    }
    localStorage.setItem(SESION, JSON.stringify({ email: mail }));
    return { ok: true };
  }

  function salir() {
    localStorage.removeItem(SESION);
  }

  function actualizarPerfil({ nombre }) {
    const s = sesion();
    if (!s) return { ok: false, error: "No hay sesión." };
    const nom = String(nombre || "").trim();
    if (nom.length < 2) return { ok: false, error: "Nombre demasiado corto." };
    const cuentas = leerCuentas();
    cuentas[s.email].nombre = nom;
    guardarCuentas(cuentas);
    return { ok: true };
  }

  globalThis.AuthAS = { sesion, registrar, entrar, salir, actualizarPerfil };
})();