$file = "d:\R_V1.2\Cloud\SchoolPilot\client\src\components\timetable-view.tsx"
$content = Get-Content $file -Raw
$content = $content -replace '                      \)\}', '                      }'
Set-Content $file $content -NoNewline
Write-Host "Fixed line 1114"
