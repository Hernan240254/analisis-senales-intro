# Cómo compartir «Análisis de señales — Intro»

Carpeta: `C:\Proyectos\analisis-senales-intro`

## Opción A — ZIP (la más fácil para compañeros)

1. Doble clic en **`Compartir.bat`** (o ejecuta `empaquetar-compartir.ps1`).
2. Se crea en el **Escritorio** un archivo `analisis-senales-intro-AAAA-MM-DD.zip`.
3. Envíalo por **WhatsApp**, **correo** o sube el ZIP a **OneDrive/Google Drive** y manda el enlace.
4. Ellos: descomprimen → **`Abrir.bat`** → listo.

**Windows / WhatsApp “archivo peligroso”:** es la marca de internet (SmartScreen), no un antivirus que encontró malware. Quien recibe: clic derecho en el ZIP → Propiedades → **Desbloquear**. Mejor aún: sube el ZIP a **OneDrive** y manda el enlace (menos alarma que el adjunto de WhatsApp). El texto listo está en `MENSAJE-WHATSAPP.txt` (bloque «archivo peligroso»).

Incluye `LEEME-INVITADO.txt` con instrucciones de una página.

## Opción B — Misma WiFi (aula, casa, laboratorio)

1. Doble clic en **`Abrir-Red.bat`**.
2. En la ventana negra copia la línea **«En la misma WiFi/LAN»**, por ejemplo:
   `http://192.168.0.42:3847/`
3. Envíala por WhatsApp; abren en el celular o portátil **conectados a la misma red**.
4. Si no entra: Firewall de Windows → permitir **Python/PowerShell** o el puerto **3847** en red privada.

## Opción C — Enlace por internet (prueba rápida, temporal)

1. Necesitas **Node.js** instalado.
2. Ejecuta **`compartir-internet.ps1`**.
3. Copia la URL `https://...` que imprime **localtunnel** y envíala.
4. Mientras la ventana siga abierta, otros pueden entrar desde cualquier sitio. Al cerrar, el enlace muere.

No uses esto para datos personales sensibles: es un túnel de demostración, no un hosting formal.

## Opción D — Publicar en la web (permanente)

La app es **100 % estática** (HTML + JS). Puedes subir la carpeta a:

- [Netlify Drop](https://app.netlify.com/drop) — arrastrar la carpeta y obtener `https://algo.netlify.app`
- GitHub Pages — subir repo y activar Pages en la rama `main`

Tras publicar, los botones **Play** y las fotos de Unsplash necesitan **HTTPS** (Netlify/Pages lo dan gratis).

## Qué debe saber quien prueba

- **Cuenta** opcional; el avance queda en **ese navegador**.
- **Sonido**: botones Play; conviene auricular.
- No abrir solo `index.html`; usar **`Abrir.bat`** o una URL `http://...` con servidor.