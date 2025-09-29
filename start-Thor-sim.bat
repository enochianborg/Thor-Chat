@echo off
REM ============================
REM CharlieSim V2 Startup Script
REM ============================

REM Step 1: Install dependencies
echo Installing dependencies...
echo call npm install express cors openai electron dotenv init -y

REM Step 2: Start backend server in a new terminal
echo Starting backend server...
start "CharlieSim Backend" cmd /k "node server.js & pause"

REM Step 3: Wait a few seconds for server to start
timeout /t 3 /nobreak >nul

REM Step 4: Launch Electron GUI in a new terminal (must run Electron, not electron.js)
echo Launching Electron GUI...
start "CharlieSim GUI" cmd /k "npm start"
REM Step 5: Keep this window open
rem pause
