/**
 * Copia la app a www/, sincroniza Capacitor y genera app-debug.apk
 * Uso: node scripts/empaquetar-apk.mjs [--sin-build]
 */

import { cp, mkdir, readdir, rm, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const www = join(raiz, "www");

const OMITIR_RAIZ = new Set([
  "android",
  "node_modules",
  "www",
  "scripts",
  "package.json",
  "package-lock.json",
  "capacitor.config.json",
  ".git",
  ".gitignore",
]);

const OMITIR_NOMBRE = (nombre) => {
  if (nombre.endsWith(".bat") || nombre.endsWith(".ps1")) return true;
  if (nombre.endsWith(".mjs")) return true;
  if (nombre.endsWith(".md")) return true;
  if (nombre === "MENSAJE-WHATSAPP.txt") return true;
  return false;
};

async function copiarApp() {
  await rm(www, { recursive: true, force: true });
  await mkdir(www, { recursive: true });

  async function recorrer(sub = "") {
    const baseOrigen = sub ? join(raiz, sub) : raiz;
    for (const nombre of await readdir(baseOrigen)) {
      if (!sub && OMITIR_RAIZ.has(nombre)) continue;
      if (OMITIR_NOMBRE(nombre)) continue;
      const rOrigen = join(baseOrigen, nombre);
      const info = await stat(rOrigen);
      const destRel = sub ? join(sub, nombre) : nombre;
      const rDest = join(www, destRel);
      if (info.isDirectory()) {
        await mkdir(rDest, { recursive: true });
        await recorrer(destRel);
        continue;
      }
      await cp(rOrigen, rDest);
    }
  }
  await recorrer("");

  const indexPath = join(www, "index.html");
  let html = await readFile(indexPath, "utf8");
  html = html.replace(
    /DOR · C:\\Proyectos\\analisis-senales-intro · Aprendizaje local en tu equipo/,
    "Análisis de señales — Intro · En tu móvil, sin PC"
  );
  html = html.replace(
    /<footer class="pie">[^<]*<\/footer>/,
    '<footer class="pie pie-movil">Modo APK · progreso en este teléfono · fotos opcionales con internet</footer>'
  );
  await writeFile(indexPath, html, "utf8");
}

function ejecutar(cmd, args, cwd, env = {}) {
  return new Promise((resolve, reject) => {
    const hijo = spawn(cmd, args, {
      cwd,
      env: { ...process.env, ...env },
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    hijo.on("error", reject);
    hijo.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} → código ${code}`));
    });
  });
}

function sdkRoot() {
  return (
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    (process.platform === "win32"
      ? join(process.env.LOCALAPPDATA || "", "Android", "Sdk")
      : join(process.env.HOME || "", "Android", "Sdk"))
  );
}

const sinBuild = process.argv.includes("--sin-build");

console.log("Copiando archivos → www/ …");
await copiarApp();

if (!existsSync(join(raiz, "node_modules", "@capacitor", "cli"))) {
  console.log("npm install …");
  await ejecutar("npm", ["install"], raiz);
}

const androidDir = join(raiz, "android");
if (!existsSync(androidDir)) {
  console.log("npx cap add android …");
  await ejecutar("npx", ["cap", "add", "android"], raiz);
}

console.log("npx cap sync android …");
await ejecutar("npx", ["cap", "sync", "android"], raiz);

if (sinBuild) {
  console.log("Omitido Gradle (--sin-build).");
  process.exit(0);
}

const sdk = sdkRoot();
if (!existsSync(sdk)) {
  console.error("No hay Android SDK. Instala Android Studio o define ANDROID_HOME.");
  process.exit(1);
}

const gradlew =
  process.platform === "win32"
    ? join(raiz, "android", "gradlew.bat")
    : join(raiz, "android", "gradlew");

console.log("Gradle assembleDebug …");
await ejecutar(gradlew, ["assembleDebug"], join(raiz, "android"), {
  ANDROID_HOME: sdk,
  ANDROID_SDK_ROOT: sdk,
});

const apkSrc = join(
  raiz,
  "android",
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk"
);
const desktop = join(
  process.env.USERPROFILE || process.env.HOME || raiz,
  "OneDrive",
  "Escritorio",
  "analisis-senales-intro.apk"
);
const desktopAlt = join(
  process.env.USERPROFILE || process.env.HOME || raiz,
  "Desktop",
  "analisis-senales-intro.apk"
);
const dest = existsSync(dirname(desktop)) ? desktop : desktopAlt;
await cp(apkSrc, dest);

console.log(`\nAPK debug:\n  ${apkSrc}\nCopia en Escritorio:\n  ${dest}`);