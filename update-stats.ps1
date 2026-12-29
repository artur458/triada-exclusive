# Reads rating, reviews and orders from the public shop page on Uzum and writes stats.json.
# No API key is needed. If anything is not found, stats.json is left as it was.
param([string]$OutFile = 'stats.json')
$ErrorActionPreference = 'Stop'

$r = Invoke-WebRequest -Uri 'https://uzum.uz/ru/shop/triada' -UseBasicParsing -TimeoutSec 30
$html = [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())

# page title contains: <star>4.8 (91+ reviews)
if ($html -notmatch '<title[^>]*>[^<]*\u2b50\s*(\d(?:[.,]\d)?)\s*\((\d+)') { throw 'Rating was not found on the shop page.' }
$rating = $Matches[1].Replace(',', '.')
$reviews = [int]$Matches[2]

# page header contains: "311 orders" (in Russian)
if ($html -notmatch 'header-info-item[^>]*>(?:\s|<!--.*?-->)*(\d[\d \u00a0]*\+?)\s*\u0437\u0430\u043a\u0430\u0437') { throw 'Orders were not found on the shop page.' }
$orders = $Matches[1].Trim()

$json = ConvertTo-Json ([ordered]@{ rating = $rating; orders = $orders; reviews = $reviews }) -Compress
$path = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutFile)
[IO.File]::WriteAllText($path, $json, (New-Object Text.UTF8Encoding($false)))
Write-Host "Shop figures: $json"
