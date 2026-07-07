@echo off
cd /d "%~dp0"
echo Stopping any process on port 4000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4000 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul
echo Starting backend server...
node dist\src\main.js
pause
