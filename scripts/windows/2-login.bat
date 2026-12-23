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
echo This opens TubuGuai's DEDICATED Chrome (separate profile).
echo Log in to each platform yourself, then close it and run 3-doctor.bat.
node src\hub.mjs login
pause
