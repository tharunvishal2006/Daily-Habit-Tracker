# Install Daymark for the current Windows user.
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

$appFiles = @('index.html', 'app.js', 'style.css', 'mark.svg', 'core.js', 'model.js', 'actions.js')
foreach ($file in $appFiles) {
    if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $file) -PathType Leaf)) {
        throw "Missing Daymark file: $file. Run the installer from an extracted ZIP or Git checkout."
    }
}

$installRoot = Join-Path $env:LOCALAPPDATA 'Daymark'
$appRoot = Join-Path $installRoot 'App'
$profileRoot = Join-Path $installRoot 'BrowserProfile'
$browserRecord = Join-Path $installRoot 'browser.txt'
$browserCandidates = @()
if (Test-Path -LiteralPath $browserRecord -PathType Leaf) {
    $browserCandidates += (Get-Content -LiteralPath $browserRecord -Raw).Trim()
}
foreach ($root in @(${env:ProgramFiles(x86)}, $env:ProgramFiles, $env:LOCALAPPDATA)) {
    if ($root) {
        $browserCandidates += Join-Path $root 'Microsoft\Edge\Application\msedge.exe'
        $browserCandidates += Join-Path $root 'Google\Chrome\Application\chrome.exe'
    }
}
$browser = $browserCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
if (-not $browser) {
    throw 'Daymark requires Microsoft Edge or Google Chrome. Install one of them and run this installer again.'
}

$programs = [Environment]::GetFolderPath([Environment+SpecialFolder]::Programs)
if (-not $programs) {
    throw 'Windows did not provide a Start menu folder for this user.'
}

New-Item -Path $appRoot -ItemType Directory -Force | Out-Null
foreach ($file in $appFiles) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination (Join-Path $appRoot $file) -Force
}

$entryUri = ([Uri](Join-Path $appRoot 'index.html')).AbsoluteUri
$shortcutPath = Join-Path $programs 'Daymark.lnk'
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $browser
$shortcut.Arguments = '--user-data-dir="{0}" --no-first-run --app="{1}"' -f $profileRoot, $entryUri
$shortcut.WorkingDirectory = $appRoot
$shortcut.Description = 'Daymark habit tracker'
$shortcut.Save()
Set-Content -LiteralPath $browserRecord -Value $browser -Encoding UTF8

Write-Host 'Daymark is installed. Open Start and search for Daymark.'
Write-Host "Installed files: $appRoot"
Write-Host "Local browser data: $profileRoot"
