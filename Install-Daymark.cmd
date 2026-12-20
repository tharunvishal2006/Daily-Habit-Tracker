@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install-Daymark.ps1"
if errorlevel 1 (
  echo Installation did not finish.
  pause
  exit /b 1
)
pause

