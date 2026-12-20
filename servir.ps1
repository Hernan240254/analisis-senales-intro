param(
  [switch]$Red,
  [int]$Port = 3847,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$listener = New-Object System.Net.HttpListener

function Get-LanIpv4 {
  $cand = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object {
      $_.PrefixOrigin -ne "WellKnown" -and
      $_.IPAddress -notlike "127.*" -and
      $_.IPAddress -notlike "169.254*"
    } |
    Sort-Object InterfaceMetric |
    Select-Object -First 1 -ExpandProperty IPAddress
  if ($cand) { return $cand }
  return $null
}

$urls = @("http://127.0.0.1:$Port/")
$lan = $null
if ($Red) {
  $lan = Get-LanIpv4
  if ($lan) {
    $urls += "http://${lan}:$Port/"
  }
}

foreach ($u in $urls) {
  $listener.Prefixes.Add($u)
}

try {
  $listener.Start()
} catch {
  if ($Red) {
    Write-Host ""
    Write-Host "No pude abrir en la red local. Prueba como administrador una sola vez:"
    Write-Host "  netsh http add urlacl url=http://+:$Port/ user=Everyone"
    Write-Host ""
    Write-Host "O usa solo en este PC: Abrir.bat"
    Write-Host "Error: $($_.Exception.Message)"
    exit 1
  }
  Write-Host "Puerto $Port ocupado. Cierre la otra ventana de la app o cambie el puerto."
  exit 1
}

if (-not $NoBrowser) {
  Start-Process "http://127.0.0.1:$Port/"
}

Write-Host ""
Write-Host "Analisis de senales — servidor activo"
Write-Host "  En este PC:    http://127.0.0.1:$Port/"
if ($lan) {
  Write-Host "  En la misma WiFi/LAN (comparte este enlace):"
  Write-Host "    http://${lan}:$Port/"
  Write-Host ""
  Write-Host "Si el celular de un companero no entra, permita el puerto $Port en Firewall de Windows."
}
Write-Host ""
Write-Host "Deje esta ventana abierta. Ctrl+C o cierre para parar."
Write-Host ""

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $relative = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart("/"))
  if ([string]::IsNullOrWhiteSpace($relative)) { $relative = "index.html" }
  $relative = $relative -replace "/", "\"
  $full = [System.IO.Path]::GetFullPath((Join-Path $root $relative))
  $rootPrefix = $root.TrimEnd("\") + "\"
  $allowed = $full.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)
  if ($allowed -and (Test-Path -LiteralPath $full -PathType Leaf)) {
    $bytes = [System.IO.File]::ReadAllBytes($full)
    $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
    $type = "application/octet-stream"
    if ($ext -eq ".html") { $type = "text/html; charset=utf-8" }
    elseif ($ext -eq ".js") { $type = "text/javascript; charset=utf-8" }
    elseif ($ext -eq ".mjs") { $type = "text/javascript; charset=utf-8" }
    elseif ($ext -eq ".css") { $type = "text/css; charset=utf-8" }
    elseif ($ext -eq ".svg") { $type = "image/svg+xml" }
    elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $type = "image/jpeg" }
    elseif ($ext -eq ".png") { $type = "image/png" }
    elseif ($ext -eq ".webp") { $type = "image/webp" }
    $context.Response.ContentType = $type
    $context.Response.ContentLength64 = $bytes.Length
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $context.Response.StatusCode = 404
  }
  $context.Response.Close()
}