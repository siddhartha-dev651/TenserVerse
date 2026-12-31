$ErrorActionPreference = "Stop"
Set-Location "C:\Users\siddh\Downloads\TensorVerse"

# 1. Remove the 3 empty 02:47 junk folders inside src\data
foreach ($junk in @("src\data\src", "src\data\_old_dummy_json", "src\data\_broken_json")) {
    if (Test-Path $junk) { Remove-Item -Path $junk -Recurse -Force }
}

# 2. Full backup before moving any JSON
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "_data_backup_$stamp"
Copy-Item -Path "src\data" -Destination $backupDir -Recurse -Force
Write-Host "Backup saved: $backupDir" -ForegroundColor Cyan

# 3. Clean old JSONs & extra languages\papers folder (keeps index.ts & tracks.ts safe)
Get-ChildItem -Path "src\data" -Filter "*.json" -Recurse | Remove-Item -Force
if (Test-Path "src\data\languages\papers") { Remove-Item -Path "src\data\languages\papers" -Recurse -Force }
New-Item -ItemType Directory -Path "src\data\papers" -Force | Out-Null
New-Item -ItemType Directory -Path "src\data\languages" -Force | Out-Null
New-Item -ItemType Directory -Path "_old_dummy_json" -Force | Out-Null
New-Item -ItemType Directory -Path "_broken_json" -Force | Out-Null

# 4. Inspect each JSON's real content and place in exact folder
$allJson = Get-ChildItem -Path $backupDir -Filter "*.json" -Recurse
foreach ($file in $allJson) {
    try {
        $raw = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
        $obj = $raw | ConvertFrom-Json
    } catch {
        Copy-Item -LiteralPath $file.FullName -Destination "_broken_json\$($file.Name)" -Force
        Write-Host "[BROKEN] $($file.Name)" -ForegroundColor Red
        continue
    }

    if ($obj -is [System.Array] -and $obj.Count -gt 0 -and $obj[0].PSObject.Properties['term']) {
        Copy-Item -LiteralPath $file.FullName -Destination "src\data\glossary.json" -Force
        Write-Host "[OK] glossary.json <- $($file.Name)" -ForegroundColor Green
    }
    elseif ($obj.PSObject.Properties['platformName'] -and $obj.PSObject.Properties['tracks']) {
        Copy-Item -LiteralPath $file.FullName -Destination "src\data\tracks.json" -Force
        Write-Host "[OK] tracks.json <- $($file.Name)" -ForegroundColor Green
    }
    elseif ($obj.PSObject.Properties['language'] -and $obj.PSObject.Properties['modules'] -and $obj.slug) {
        $dest = "src\data\languages\$($obj.slug).json"
        Copy-Item -LiteralPath $file.FullName -Destination $dest -Force
        Write-Host "[OK] $dest <- $($file.Name)" -ForegroundColor Green
    }
    elseif ($obj.PSObject.Properties['prestige'] -and $obj.PSObject.Properties['slug'] -and $obj.PSObject.Properties['levels'] -and $obj.levels.PSObject.Properties['beginner']) {
        $dest = "src\data\papers\$($obj.slug).json"
        Copy-Item -LiteralPath $file.FullName -Destination $dest -Force
        Write-Host "[OK] $dest <- $($file.Name)" -ForegroundColor Green
    }
    else {
        Copy-Item -LiteralPath $file.FullName -Destination "_old_dummy_json\$($file.Name)" -Force
        Write-Host "[DUMMY MOVED] $($file.Name)" -ForegroundColor Yellow
    }
}

Write-Host "`n=== DONE! FINAL CHECK ===" -ForegroundColor Cyan
Write-Host "src\data JSONs      :" ((@(Get-ChildItem "src\data\*.json" -ErrorAction SilentlyContinue) | ForEach-Object Name) -join ", ")
Write-Host "src\data\papers     :" @(Get-ChildItem "src\data\papers\*.json" -ErrorAction SilentlyContinue).Count "papers"
Write-Host "src\data\languages  :" ((@(Get-ChildItem "src\data\languages\*.json" -ErrorAction SilentlyContinue) | ForEach-Object Name) -join ", ")
