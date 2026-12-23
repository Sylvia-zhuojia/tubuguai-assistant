@echo off
set "ROOT=%~dp0"
if not exist "%ROOT%src" set "ROOT=%~dp0..\..\"
if not exist "%ROOT%.\src\demo.mjs" (
  echo [STOP] TubuGuai is NOT installed yet - %ROOT% not found.
  echo Please run install-windows.ps1 FIRST, then double-click this file.
  pause
  exit /b 1
)
cd /d "%ROOT%."
echo TubuGuai DEMO mode - fake data, no real accounts touched.
echo Open in browser: http://localhost:8788/?key=demo
echo Press Ctrl+C in this window to stop.
node src\demo.mjs
pause
