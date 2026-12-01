# Removes UDownloader for the current user: the app, its shortcuts, its settings and its
# Installed apps entry. Your downloaded files are never touched.
# Windows runs this from Settings > Apps > Installed apps > UDownloader > Uninstall.
$ErrorActionPreference = 'SilentlyContinue'

$appDir   = Join-Path $env:LOCALAPPDATA 'Programs\UDownloader'
$regKey   = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\UDownloader'
$settings = Join-Path $env:APPDATA 'UDownloader'
$links = @(
  (Join-Path ([Environment]::GetFolderPath('Desktop')) 'UDownloader.lnk'),
  (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\UDownloader.lnk')
)

Get-Process UDownloader | Stop-Process -Force
Start-Sleep -Milliseconds 800

foreach ($l in $links) { Remove-Item -LiteralPath $l -Force }
Remove-Item -LiteralPath $regKey -Recurse -Force

# Only ever delete the app's own folders, never anything above them.
if ($appDir -like '*\Programs\UDownloader' -and (Test-Path (Join-Path $appDir 'UDownloader.exe'))) {
  Remove-Item -LiteralPath $appDir -Recurse -Force
}
if ($settings -like '*\Roaming\UDownloader') {
  Remove-Item -LiteralPath $settings -Recurse -Force
}
