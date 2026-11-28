@echo off
rem Startet zusätzlich einen HTTPS-Server, damit die Meta Quest 3 im selben WLAN in VR gehen kann.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js wurde nicht gefunden. Bitte von https://nodejs.org installieren. & pause & exit /b 1)
if not exist tools\cert\cert.pem powershell -NoProfile -ExecutionPolicy Bypass -File tools\make-cert.ps1
echo.
echo Auf der Quest 3 im Browser die unten angezeigte https://...:8443-Adresse oeffnen,
echo die Zertifikatswarnung mit "Erweitert" - "Weiter zu ..." bestaetigen und dann "In VR betreten" waehlen.
echo.
node tools\serve.mjs --https
pause
