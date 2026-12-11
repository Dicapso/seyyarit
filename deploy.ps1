# Saytı seyyarit.pages.dev-ə yükləyir (yalnız sayt faylları; .git, .omc və s. getmir)
$ErrorActionPreference = "Stop"
$src  = $PSScriptRoot
$dist = Join-Path $env:TEMP "seyyarit-dist"
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory $dist | Out-Null
Copy-Item (Join-Path $src "index.html"), (Join-Path $src "styles.css") $dist
Copy-Item (Join-Path $src "*.js") $dist   # app.js, data.js, i18n-*.js
Copy-Item (Join-Path $src "assets") $dist -Recurse
Push-Location $dist
# Wrangler xəbərdarlıqları stderr-ə yazır; PowerShell 5.1 bunu səhv saymasın
$ErrorActionPreference = "Continue"
$env:WRANGLER_HIDE_BANNER = "true"
try { npx -y wrangler pages deploy . --project-name seyyarit --branch main --commit-dirty=true }
finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { Write-Host "Yükləmə alınmadı (kod $LASTEXITCODE)" -ForegroundColor Red; exit $LASTEXITCODE }
Write-Host "Hazırdır: https://seyyarit.pages.dev" -ForegroundColor Green
