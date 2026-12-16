@echo off
rem Abre a wiki no navegador. Feche esta janela para parar.
cd /d "%~dp0"
if not exist node_modules call npm ci
node node_modules/vite/bin/vite.js --open
pause
