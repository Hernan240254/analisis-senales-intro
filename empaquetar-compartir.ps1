$ErrorActionPreference = "Stop"
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$fecha = Get-Date -Format "yyyy-MM-dd"
$zipName = "analisis-senales-intro-$fecha.zip"
$outDir = [Environment]::GetFolderPath("Desktop")
$zipPath = Join-Path $outDir $zipName

$excl = @("*.mjs")
$temp = Join-Path $env:TEMP "analisis-senales-pack"
if (Test-Path $temp) { Remove-Item $temp -Recurse -Force }
New-Item -ItemType Directory -Path $temp | Out-Null

Get-ChildItem -LiteralPath $root -Force | Where-Object {
  $_.Name -notin @("empaquetar-compartir.ps1", "compartir-internet.ps1")
} | ForEach-Object {
  if ($_.PSIsContainer) {
    Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $temp $_.Name) -Recurse -Force
  } else {
    $skip = $false
    foreach ($pat in $excl) {
      if ($_.Name -like $pat) { $skip = $true; break }
    }
    if (-not $skip) { Copy-Item -LiteralPath $_.FullName -Destination $temp -Force }
  }
}

$invitado = @"
ANALISIS DE SENALES — INTRO
===========================

1) Descomprime esta carpeta (o abre el ZIP con doble clic en Windows 11).

2) Doble clic en:  Abrir.bat

3) Se abre el navegador en http://127.0.0.1:3847/

4) Usa auriculares para los botones Play.

5) Crear cuenta es opcional (el progreso queda en ese equipo).

Si Windows dice que el ZIP o Abrir.bat es peligroso:
  No instala nada. WhatsApp marca el archivo como "de internet".
  Clic derecho en el ZIP (o en Abrir.bat) → Propiedades → casilla Desbloquear → Aplicar.
  Si aparece "Windows protegio tu PC": Mas informacion → Ejecutar de todas formas.

Problemas:
  - Pantalla en blanco: no abras index.html directo; usa Abrir.bat.
  - Sin sonido: sube volumen y pulsa Play otra vez (el navegador pide activar audio).

Hecho por Hernan — curso de analisis de senales (primer parcial).
"@
Set-Content -LiteralPath (Join-Path $temp "LEEME-INVITADO.txt") -Value $invitado -Encoding UTF8

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $temp "*") -DestinationPath $zipPath -CompressionLevel Optimal
Remove-Item $temp -Recurse -Force

Write-Host "Listo: $zipPath"
Write-Host "Enviar por WhatsApp / correo / OneDrive (si pesa mucho, sube el ZIP a la nube y manda el enlace)."
explorer.exe "/select,$zipPath"