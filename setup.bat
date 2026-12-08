@echo off
title Chitkara University Lost and Found Setup & Launch
color 0C
echo =======================================================================
echo    CHITKARA UNIVERSITY - LOST AND FOUND SYSTEM
echo    Campus: Rajpura, Punjab (Course: 24CAI0303 Back End Engineering)
echo =======================================================================
echo.

if not exist "server\node_modules\" (
    echo [1/3] Installing Backend Server Dependencies...
    cd server
    call npm install
    cd ..
) else (
    echo [1/3] Backend dependencies already installed.
)

if not exist "client\node_modules\" (
    echo [2/3] Installing Frontend Client Dependencies...
    cd client
    call npm install
    cd ..
) else (
    echo [2/3] Frontend dependencies already installed.
)

if not exist "server\.env" (
    copy "server\.env.example" "server\.env" >nul
    echo Created server\.env from the example configuration.
    echo Replace its JWT_SECRET before using the app beyond a local demo.
)

echo.
echo [3/3] Launching Backend Server and Frontend Client...
echo.

start "Chitkara Backend (Port 5000)" cmd /k "cd server && npm run dev"
timeout /t 2 /nobreak >nul
start "Chitkara Frontend (Port 5173)" cmd /k "cd client && npm run dev"

echo.
echo =======================================================================
echo  SUCCESS! Both servers are now running:
echo  - Frontend Portal:  http://localhost:5173
echo  - Backend API:      http://localhost:5000/api/health
echo =======================================================================
echo.
pause
