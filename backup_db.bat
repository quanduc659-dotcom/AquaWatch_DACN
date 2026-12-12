@echo off
REM Script backup database (Windows)

setlocal enabledelayedexpansion

set TIMESTAMP=%date:~-4%%date:~-7,2%%date:~-10,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set BACKUP_DIR=backups
set BACKUP_FILE=%BACKUP_DIR%\web_gis_db_%TIMESTAMP%.sql

REM Tạo thư mục backup nếu chưa có
if not exist %BACKUP_DIR% mkdir %BACKUP_DIR%

echo =========================================
echo Backup Database Web GIS
echo =========================================
echo.

REM Kiểm tra PostgreSQL
pg_dump --version >nul 2>&1
if errorlevel 1 (
    echo [X] pg_dump chưa được cài đặt
    pause
    exit /b 1
)

REM Backup database
echo Đang backup database...
pg_dump -U postgres web_gis_db > %BACKUP_FILE%

REM Kiểm tra file backup
if exist %BACKUP_FILE% (
    for %%A in (%BACKUP_FILE%) do set SIZE=%%~zA
    echo [OK] Backup thành công
    echo   File: %BACKUP_FILE%
    echo   Size: %SIZE% bytes
) else (
    echo [X] Backup thất bại
    pause
    exit /b 1
)

REM Xóa backup cũ hơn 30 ngày
REM Sử dụng forfiles để xóa file cũ
forfiles /P %BACKUP_DIR% /M *.sql /D -30 /C "cmd /c del @path" 2>nul

echo.
echo Danh sách backup:
dir %BACKUP_DIR%\*.sql /b /o-d | head -10

echo.
echo =========================================
echo Backup hoàn tất!
echo =========================================

pause
