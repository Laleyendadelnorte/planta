$ErrorActionPreference = "Stop"

$url = "http://localhost:5200"
$browserCandidates = @(
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
)

$browserPath = $browserCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browserPath) {
  Write-Error "No se encontro Chrome ni Edge instalados."
}

Start-Process -FilePath $browserPath -ArgumentList $url
Write-Output "Abriendo $url con $browserPath"
