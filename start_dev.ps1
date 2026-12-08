$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
if (-not $scriptDir) { $scriptDir = "d:\local project" }

Write-Host "========================================================" -ForegroundColor Green
Write-Host "  Starting FixLocal Full-Stack Platform (Hyderabad)" -ForegroundColor Yellow
Write-Host "========================================================" -ForegroundColor Green

# Start Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\backend'; & 'D:\Python313\python.exe' run.py"

Start-Sleep -Seconds 2

# Start Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\frontend'; npm run dev"

Write-Host "Servers initiated:" -ForegroundColor Cyan
Write-Host "-> Backend API: http://127.0.0.1:8000 (Swagger docs at /docs)" -ForegroundColor White
Write-Host "-> Frontend UI:  http://localhost:5173" -ForegroundColor White
