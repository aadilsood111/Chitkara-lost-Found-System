@echo off
cd /d "%~dp0"
title Chitkara University Lost and Found System
echo ====================================================================
echo Starting Chitkara University Lost and Found System (MERN Stack)
echo Campus: Rajpura, Punjab - Course: 24CAI0303 Back End Engineering
echo ====================================================================

if not exist "server\.env" (
  copy "server\.env.example" "server\.env" >nul
  echo Created server\.env from the example configuration.
  echo Replace its JWT_SECRET before using the app beyond a local demo.
)

start "Chitkara Backend Server (Port 5000)" cmd /k "cd /d "%~dp0server" && npm run dev"
timeout /t 2 /nobreak >nul
start "Chitkara Frontend Client (Port 5173)" cmd /k "cd /d "%~dp0client" && npm run dev"

echo.
echo Server starting at http://localhost:5000
echo Client starting at http://localhost:5173
echo.
echo Both terminal windows have been launched!
