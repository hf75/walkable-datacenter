# Erzeugt ein selbstsigniertes Zertifikat für den lokalen HTTPS-Server (für Meta Quest 3 im WLAN).
# Aufruf: powershell -ExecutionPolicy Bypass -File tools\make-cert.ps1
$ErrorActionPreference = 'Stop'
$dir = Join-Path $PSScriptRoot 'cert'
New-Item -ItemType Directory -Force $dir | Out-Null
$openssl = (Get-Command openssl -ErrorAction SilentlyContinue).Source
if (-not $openssl) {
  foreach ($cand in @('C:\Program Files\Git\usr\bin\openssl.exe', 'C:\Program Files (x86)\Git\usr\bin\openssl.exe')) {
    if (Test-Path $cand) { $openssl = $cand; break }
  }
}
if (-not $openssl) { throw 'openssl wurde nicht gefunden. Bitte "Git for Windows" installieren (enthält openssl).' }
$ips = @(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | ForEach-Object { $_.IPAddress })
$san = 'DNS:localhost,IP:127.0.0.1'
foreach ($ip in $ips) { $san += ",IP:$ip" }
& $openssl req -x509 -newkey rsa:2048 -nodes -keyout (Join-Path $dir 'key.pem') -out (Join-Path $dir 'cert.pem') -days 825 -subj '/CN=Begehbares-Rechenzentrum-lokal' -addext "subjectAltName=$san"
Write-Host ''
Write-Host "Zertifikat erstellt in $dir (gültig für: $san)" -ForegroundColor Green
