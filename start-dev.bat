@echo off
title Chitkara University Lost and Found System
echo ====================================================================
echo Starting Chitkara University Lost and Found System (MERN Stack)
echo Campus: Rajpura, Punjab | Course: 24CAI0303 Back End Engineering
echo ====================================================================

start "Chitkara Backend Server (Port 5000)" cmd /k "cd server && npm run dev"
timeout /t 2 /nobreak >nul
start "Chitkara Frontend Client (Port 5173)" cmd /k "cd client && npm run dev"

echo.
echo Server starting at http://localhost:5000
echo Client starting at http://localhost:5173
echo.
echo Both terminal windows have been launched!
