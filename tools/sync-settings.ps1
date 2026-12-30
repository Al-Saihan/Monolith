# Rebuilds js/config/settings.js from project.json. Run it after every change to the settings in project.json:
#   powershell -ExecutionPolicy Bypass -File tools\sync-settings.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$utf8 = New-Object System.Text.UTF8Encoding $false
$project = [IO.File]::ReadAllText("$root\project.json", $utf8) | ConvertFrom-Json

$lines = foreach ($p in $project.general.properties.PSObject.Properties) {
    '    "' + $p.Name + '": ' + ($p.Value | ConvertTo-Json -Depth 10 -Compress)
}
$text = "/* Made by tools/sync-settings.ps1 from project.json. Do not edit: change project.json and run it again. */`n" +
    "var SETTINGS = {`n" + ($lines -join ",`n") + "`n};`n"
[IO.File]::WriteAllText("$root\js\config\settings.js", $text, $utf8)
Write-Output "settings.js updated: $(@($lines).Count) settings"
