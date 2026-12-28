$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$NsiScript = Join-Path $Root "installer\edgegauge.nsi"
$DistDir = Join-Path $Root "dist"
$AppExe = Join-Path $DistDir "edgegauge.exe"
$HelperExe = Join-Path $DistDir "edgegauge-sensor-svc.exe"
$IconPath = Join-Path $Root "src-tauri\icons\icon.ico"
$PkgVersion = (Get-Content (Join-Path $Root "package.json") -Raw | ConvertFrom-Json).version
$OutSetup = Join-Path $DistDir "EdgeGauge_${PkgVersion}_x64-setup.exe"

foreach ($req in @($AppExe, $HelperExe, $IconPath, $NsiScript)) {
    if (-not (Test-Path $req)) {
        throw "Required file missing: $req"
    }
}

$Makensis = $null
$PathCmd = Get-Command "makensis.exe" -ErrorAction SilentlyContinue
if ($PathCmd) {
    $Makensis = $PathCmd.Source
}
if (-not $Makensis) {
    $Candidates = @(
        (Join-Path $env:LOCALAPPDATA "tauri\NSIS-3.13\makensis.exe"),
        (Join-Path ${env:ProgramFiles(x86)} "NSIS\makensis.exe")
    )
    foreach ($c in $Candidates) {
        if ($c -and (Test-Path $c)) {
            $Makensis = $c
            break
        }
    }
}
if (-not $Makensis) {
    $Wildcard = Get-ChildItem -Path (Join-Path $env:LOCALAPPDATA "tauri") -Filter "makensis.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($Wildcard) {
        $Makensis = $Wildcard.FullName
    }
}
if (-not $Makensis) {
    throw "makensis.exe not found in PATH, %LOCALAPPDATA%\tauri, or Program Files (x86)\NSIS."
}

# Hygiene: remove superseded installer versions and checksums
Get-ChildItem -Path $DistDir -Filter "EdgeGauge_*_x64-setup.exe*" -ErrorAction SilentlyContinue | Remove-Item -Force

Write-Host "Building setup installer with: $Makensis"
& $Makensis /V2 $NsiScript
if ($LASTEXITCODE -ne 0) {
    throw "makensis failed with exit code $LASTEXITCODE"
}

if (-not (Test-Path $OutSetup)) {
    throw "Expected installer not produced: $OutSetup"
}

$Item = Get-Item $OutSetup
$Sha256 = (Get-FileHash -Path $OutSetup -Algorithm SHA256).Hash.ToLowerInvariant()
$ShaLine = "$Sha256  $(Split-Path -Leaf $OutSetup)"
$ShaPath = "$OutSetup.sha256"
[System.IO.File]::WriteAllText($ShaPath, "$ShaLine`n", (New-Object System.Text.UTF8Encoding($false)))
Write-Host ("Built setup installer: {0} ({1:N2} MB)" -f $Item.FullName, ($Item.Length / 1MB))
Write-Host ("SHA-256: {0} -> {1}" -f $Sha256, $ShaPath)
