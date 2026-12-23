@echo off
set "ROOT=%~dp0"
if not exist "%ROOT%src" set "ROOT=%~dp0..\..\"
if not exist "%ROOT%.\src\hub.mjs" (
  echo [STOP] TubuGuai is NOT installed yet - %ROOT% not found.
  echo Please run install-windows.ps1 FIRST.
  pause
  exit /b 1
)
if not exist "%ROOT%.\data" mkdir "%ROOT%.\data"
cd /d "%ROOT%."
echo Checking platform login status and upload pages (no upload, no fill).
node src\hub.mjs doctor %*
pause
