# Túnel temporal (~2 h típico) para que alguien fuera de tu WiFi pruebe la app.
# Requiere Node.js (npx). No sube archivos a ningún servidor: solo reenvía el puerto local.

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$port = 3847

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host "Falta Node.js. Instálalo desde https://nodejs.org o usa Abrir-Red.bat (misma WiFi) o el ZIP."
  exit 1
}

Write-Host "Levantando servidor local en puerto $port ..."
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = "powershell.exe"
$psi.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$root\servir.ps1`" -NoBrowser"
$psi.WorkingDirectory = $root
$psi.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Minimized
$srv = [System.Diagnostics.Process]::Start($psi)
Start-Sleep -Seconds 2

Write-Host "Creando enlace publico (localtunnel) ..."
Write-Host "Cuando aparezca la URL https://.... ltrc.gg o similar, copiala y enviala."
Write-Host "Cierra esta ventana para cortar el túnel."
Write-Host ""

Push-Location $root
try {
  npx --yes localtunnel --port $port
} finally {
  Pop-Location
  if ($srv -and -not $srv.HasExited) { $srv.Kill() }
}