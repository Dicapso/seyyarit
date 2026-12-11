# Saytı seyyarit.pages.dev-ə yükləyir (yalnız sayt faylları; .git, .omc və s. getmir)
$ErrorActionPreference = "Stop"
$src  = $PSScriptRoot
$dist = Join-Path $env:TEMP "seyyarit-dist"
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory $dist | Out-Null
Copy-Item (Join-Path $src "index.html"), (Join-Path $src "app.js"), (Join-Path $src "data.js"), (Join-Path $src "styles.css") $dist
Copy-Item (Join-Path $src "assets") $dist -Recurse
Push-Location $dist
try { npx -y wrangler pages deploy . --project-name seyyarit --branch main --commit-dirty=true }
finally { Pop-Location }
