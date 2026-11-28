@echo off
rem Startet den lokalen Webserver und oeffnet das Rechenzentrum im Standardbrowser.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js wurde nicht gefunden. Bitte von https://nodejs.org installieren. & pause & exit /b 1)
node tools\serve.mjs --open
pause
