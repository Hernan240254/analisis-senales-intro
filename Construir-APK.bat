@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "node --version" >nul 2>&1
if errorlevel 1 (
  echo Necesitas Node.js: https://nodejs.org
  pause
  exit /b 1
)
node scripts\empaquetar-apk.mjs
echo.
pause