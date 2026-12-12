@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo O Node.js nao foi encontrado. Instale em https://nodejs.org e tente de novo. & pause & exit /b 1)
set "ARQ=%~1"
if "%ARQ%"=="" for /f "delims=" %%F in ('dir /b /o-d "%USERPROFILE%\Downloads\revisao-progresso_*.json" 2^>nul') do if not defined ARQ set "ARQ=%USERPROFILE%\Downloads\%%F"
if "%ARQ%"=="" (echo Arraste o arquivo revisao-progresso_....json para cima deste .bat. & pause & exit /b 1)
echo Arquivo: %ARQ%
echo.
node aplicar.js "%ARQ%"
echo.
pause
