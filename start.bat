@echo off
title AquaWatch HCMC - Web GIS Server
cls

echo =========================================================================
echo   AquaWatch HCMC - Web GIS Environment Monitoring System 2020 - 2026
echo =========================================================================
echo.

set "ROOT_DIR=%~dp0"
cd /d "%ROOT_DIR%"

REM 1. Free port 8000 if already occupied
for /f "tokens=5" %%a in ('netstat -aon ^| findstr /r ":8000.*LISTENING"') do (
    echo [INFO] Port 8000 is occupied by PID %%a. Freeing port...
    taskkill /F /PID %%a >nul 2>&1
)

REM 2. Determine Python executable
set "PYTHON_EXE=%ROOT_DIR%backend\venv\Scripts\python.exe"
if not exist "%PYTHON_EXE%" (
    set "PYTHON_EXE=python"
)

echo [OK] Python: %PYTHON_EXE%

REM 3. Build frontend if dist missing
if not exist "%ROOT_DIR%frontend\dist\index.html" (
    echo [INFO] Building frontend...
    cd /d "%ROOT_DIR%frontend"
    call npm run build
    cd /d "%ROOT_DIR%"
)

REM 4. Open browser
start "" http://localhost:8000

REM 5. Start uvicorn server
echo.
echo =========================================================================
echo   SERVER IS RUNNING AT: http://localhost:8000
echo   - Web GIS App: http://localhost:8000
echo   - API Docs:    http://localhost:8000/docs
echo   - Press CTRL+C to stop
echo =========================================================================
echo.

cd /d "%ROOT_DIR%backend"
"%PYTHON_EXE%" -m uvicorn app.main:app --host 0.0.0.0 --port 8000

pause
