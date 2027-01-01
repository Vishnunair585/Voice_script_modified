@echo off
cd /d "%~dp0"
if not exist dist\index.html (
  echo Run "npm install" and "npm run build" once first.
  pause
  exit /b 1
)
start "VoiceScript server" /min node serve.mjs
timeout /t 2 >nul
start chrome http://localhost:4173
