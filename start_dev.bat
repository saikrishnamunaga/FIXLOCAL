@echo off
echo ========================================================
echo   Starting FixLocal - Full Stack Development Servers
echo   Hyderabad, Telangana, India
echo ========================================================

cd /d "%~dp0"

echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000
start "FixLocal Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && "D:\Python313\python.exe" run.py"

timeout /t 2 /nobreak >nul

echo [2/2] Starting React + Vite Frontend on http://localhost:5173
start "FixLocal Frontend (Vite)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Both servers are launching!
echo Backend API Docs: http://127.0.0.1:8000/docs
echo Frontend Web App: http://localhost:5173
echo ========================================================
