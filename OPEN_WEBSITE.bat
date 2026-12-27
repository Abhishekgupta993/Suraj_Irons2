@echo off
title Suraj Welding, Fabrication & Plumbing Works
cd /d "%~dp0"
echo Starting Permanent Database Server (port 4000)...
start "Suraj DB Server" /min cmd /c "node server/index.js"
timeout /t 1 /nobreak >nul
echo Starting Web Frontend (http://localhost:5173/)...
start "" http://localhost:5173/
npm run dev -- --port 5173
