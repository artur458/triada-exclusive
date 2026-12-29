# Loads products from the official Uzum Seller API and writes products.json.
# The API key comes from the UZUM_API_KEY environment variable (GitHub secret). Never put it in this file.
# Only public fields go to products.json: id, title, price, photo.
param(
    [string]$OutFile = 'products.json',
    [string]$BaseUrl = 'https://api-seller.uzum.uz/api/seller-openapi'
)
$ErrorActionPreference = 'Stop'

if (-not $env:UZUM_API_KEY) { throw 'UZUM_API_KEY is not set.' }
$key = $env:UZUM_API_KEY.Trim()
$headers = @{ Authorization = $key; Accept = 'application/json' }
# Uzum expects the bare key, which PowerShell 7 would otherwise reject as a malformed header
$extra = @{}
if ((Get-Command Invoke-WebRequest).Parameters.ContainsKey('SkipHeaderValidation')) { $extra.SkipHeaderValidation = $true }

function Get-Api([string]$path) {
    # read bytes and decode as UTF-8 so Russian titles stay intact
    $r = Invoke-WebRequest -Uri "$BaseUrl$path" -Headers $headers -UseBasicParsing -TimeoutSec 60 @extra
    [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()) | ConvertFrom-Json
}

$products = New-Object System.Collections.ArrayList
$shops = Get-Api '/v1/shops'
foreach ($shop in $shops) {
    for ($page = 0; $page -lt 100; $page++) {
        $data = Get-Api "/v1/product/shop/$($shop.id)?size=100&page=$page&filter=ACTIVE&sortBy=ORDERS&order=DESC"
        $list = @($data.productList)
        foreach ($p in $list) {
            if (-not $p) { continue }
            # only variants that are in stock and have a price
            $skus = @($p.skuList | Where-Object { $_ -and -not $_.archived -and -not $_.blocked -and $_.price -gt 0 -and ($_.quantityActive + $_.quantityFbs) -gt 0 })
            if ($skus.Count -eq 0) { continue }
            $prices = @($skus | ForEach-Object { [long]$_.price } | Sort-Object)
            $image = @($p.previewImg, $p.image, $skus[0].previewImage) | Where-Object { $_ -like 'https://*' } | Select-Object -First 1
            [void]$products.Add([ordered]@{
                id    = [long]$p.productId
                title = [string]$p.title
                price = $prices[0]
                from  = ($prices[0] -ne $prices[-1])
                image = [string]$image
            })
        }
        if ($list.Count -lt 100) { break }
    }
}

# an empty answer is treated as a failure, so the site keeps the previous list
if ($products.Count -eq 0) { throw 'Uzum returned no products in stock. products.json was not changed.' }

$json = ConvertTo-Json -InputObject @($products.ToArray()) -Depth 3
$path = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutFile)
[IO.File]::WriteAllText($path, $json, (New-Object Text.UTF8Encoding($false)))
Write-Host "Saved products: $($products.Count)"
