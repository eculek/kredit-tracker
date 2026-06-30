@echo off
title KreditTracker
cd /d "%~dp0"
echo.
echo  ==============================
echo    KreditTracker wird gestartet
echo  ==============================
echo.
echo  PC-Browser: http://localhost:5173
echo  Handy (gleines WLAN): http://192.168.0.190:5173
echo.
echo  Zum Beenden: dieses Fenster schliessen.
echo.
start http://localhost:5173
npm run dev
