@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo O Node.js nao foi encontrado. Instale em https://nodejs.org e tente de novo. & pause & exit /b 1)
echo Extraindo os textos do jogo...
node extrair.js
if errorlevel 1 (pause & exit /b 1)
start "" "%~dp0revisao.html"
