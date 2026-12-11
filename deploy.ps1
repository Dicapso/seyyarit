# Saytı seyyarit.pages.dev-ə yükləyir (yalnız sayt faylları; .git, .omc və s. getmir)
$ErrorActionPreference = "Stop"
$src  = $PSScriptRoot
$dist = Join-Path $env:TEMP "seyyarit-dist"

# Məhsul paneli üçün Cloudflare KV yaddaşının ID-si (wrangler kv namespace create ilə yaradılıb)
$KV_ID = "52dfd89494fa48f2adf8cb235640ad42"

if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory $dist | Out-Null
Copy-Item (Join-Path $src "index.html"), (Join-Path $src "panel.html"), (Join-Path $src "styles.css") $dist
Copy-Item (Join-Path $src "*.js") $dist   # app.js, data.js, i18n-*.js, icons.js
Copy-Item (Join-Path $src "assets") $dist -Recurse
Copy-Item (Join-Path $src "functions") $dist -Recurse   # /api — məhsul paneli
if ($KV_ID) {
  # KV bağlantısı: binding adı PRODUCTS_KV (functions/api/[[path]].js bunu gözləyir)
  @"
name = "seyyarit"
pages_build_output_dir = "."
compatibility_date = "2025-01-01"

[[kv_namespaces]]
binding = "PRODUCTS_KV"
id = "$KV_ID"
"@ | Set-Content (Join-Path $dist "wrangler.toml") -Encoding ascii
  # wrangler.toml-u ictimai göstərmə
  "/wrangler.toml / 301" | Set-Content (Join-Path $dist "_redirects") -Encoding ascii
} else {
  Write-Host "Diqqət: KV_ID boşdur — məhsul paneli yaddaşsız işləməyəcək" -ForegroundColor Yellow
}
Push-Location $dist
# Wrangler xəbərdarlıqları stderr-ə yazır; PowerShell 5.1 bunu səhv saymasın
$ErrorActionPreference = "Continue"
$env:WRANGLER_HIDE_BANNER = "true"
try { npx -y wrangler pages deploy . --project-name seyyarit --branch main --commit-dirty=true }
finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { Write-Host "Yükləmə alınmadı (kod $LASTEXITCODE)" -ForegroundColor Red; exit $LASTEXITCODE }
Write-Host "Hazırdır: https://seyyarit.pages.dev" -ForegroundColor Green
