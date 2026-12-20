@echo off
cd /d "%~dp0"
echo.
echo [1] Crear ZIP en el Escritorio para enviar por correo / Drive / WhatsApp
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0empaquetar-compartir.ps1"
echo.
echo [2] Para la MISMA WiFi: ejecuta Abrir-Red.bat y copia el enlace que dice "comparte".
echo [3] Para internet temporal: compartir-internet.ps1 (requiere Node).
echo.
pause