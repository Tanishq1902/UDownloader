# Installs (or updates) UDownloader for the current user from the packaged build:
# copies dist\UDownloader-win32-x64 to %LOCALAPPDATA%\Programs\UDownloader, creates the Desktop
# and Start menu shortcuts, and registers it in Settings > Apps > Installed apps.
# Run after `npm run package`:  powershell -ExecutionPolicy Bypass -File installer\install.ps1 [-Launch]
param([switch]$Launch)
$ErrorActionPreference = 'Stop'

$root   = Split-Path -Parent $PSScriptRoot
$src    = Join-Path $root 'dist\UDownloader-win32-x64'
$appDir = Join-Path $env:LOCALAPPDATA 'Programs\UDownloader'
$exe    = Join-Path $appDir 'UDownloader.exe'
$regKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\UDownloader'
$version = (Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json).version

if (-not (Test-Path (Join-Path $src 'UDownloader.exe'))) { throw "No packaged build at $src. Run npm run package first." }

Get-Process UDownloader -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 800

robocopy $src $appDir /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Copy failed (robocopy $LASTEXITCODE)" }
Copy-Item (Join-Path $PSScriptRoot 'uninstall.ps1') (Join-Path $appDir 'uninstall.ps1') -Force

$shell = New-Object -ComObject WScript.Shell
foreach ($dir in @([Environment]::GetFolderPath('Desktop'), (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'))) {
  $lnk = $shell.CreateShortcut((Join-Path $dir 'UDownloader.lnk'))
  $lnk.TargetPath = $exe
  $lnk.WorkingDirectory = $appDir
  $lnk.IconLocation = "$exe,0"
  $lnk.Description = 'Save a video or its audio'
  $lnk.Save()
}

$sizeKb = [int]((Get-ChildItem $appDir -Recurse -File | Measure-Object Length -Sum).Sum / 1KB)
$uninstall = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$appDir\uninstall.ps1`""
New-Item -Path $regKey -Force | Out-Null
$values = @{
  DisplayName     = 'UDownloader'
  DisplayVersion  = $version
  DisplayIcon     = "$exe,0"
  Publisher       = 'UDownloader'
  InstallLocation = $appDir
  InstallDate     = (Get-Date -Format 'yyyyMMdd')
  UninstallString = $uninstall
  QuietUninstallString = $uninstall
}
foreach ($k in $values.Keys) { New-ItemProperty -Path $regKey -Name $k -Value $values[$k] -PropertyType String -Force | Out-Null }
New-ItemProperty -Path $regKey -Name EstimatedSize -Value $sizeKb -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path $regKey -Name NoModify -Value 1 -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path $regKey -Name NoRepair -Value 1 -PropertyType DWord -Force | Out-Null

Write-Output "Installed UDownloader $version to $appDir ($([math]::Round($sizeKb/1024)) MB)"
if ($Launch) { Start-Process $exe }
