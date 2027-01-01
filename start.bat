@echo off
rem Castarro launcher for Windows (runs the app from source).
rem macOS: double-click start.command instead. Linux: run ./start.sh
rem Needs: Node.js 18+, Python 3.9+, FFmpeg (ffmpeg + ffprobe).
rem Your keys go in .env (created from .env.example on first run).

setlocal EnableExtensions
title Castarro
cd /d "%~dp0"

set "MISSING=0"
echo Castarro: checking requirements...

rem --- Node.js + npm ---
where node >nul 2>nul || goto :no_node
where npm >nul 2>nul || goto :no_node
node -e "process.exit(parseInt(process.versions.node) >= 18 ? 0 : 1)" >nul 2>nul || goto :no_node
for /f "delims=" %%V in ('node --version') do echo   [ok] Node.js %%V
goto :check_python
:no_node
echo   [missing] Node.js 18 or newer
echo     Install:  winget install OpenJS.NodeJS.LTS
echo     Or download: https://nodejs.org
set "MISSING=1"

:check_python
set "PY="
set "PYCHECK=import sys; print(sys.executable) if sys.version_info >= (3, 9) else None"
if exist "desktop\resources\python\python.exe" set "PY=%CD%\desktop\resources\python\python.exe"
if not defined PY for /f "delims=" %%P in ('py -3 -c "%PYCHECK%" 2^>nul') do set "PY=%%P"
if not defined PY for /f "delims=" %%P in ('python -c "%PYCHECK%" 2^>nul') do set "PY=%%P"
if not defined PY goto :no_python
echo   [ok] Python: "%PY%"
goto :check_ffmpeg
:no_python
echo   [missing] Python 3.9 or newer
echo     Install:  winget install Python.Python.3.12
echo     Or download: https://www.python.org/downloads/
set "MISSING=1"

:check_ffmpeg

rem --- FFmpeg + FFprobe ---
for %%T in (ffmpeg ffprobe) do call :check_tool %%T

if "%MISSING%"=="1" (
  echo.
  echo Install the missing items above, then run start.bat again.
  pause
  exit /b 1
)

if /i "%~1"=="--check" (
  echo.
  echo All requirements found.
  exit /b 0
)

rem --- Personal settings file, never uploaded to GitHub ---
if not exist ".env" if exist ".env.example" (
  copy /y ".env.example" ".env" >nul
  echo.
  echo Created .env from .env.example. Add your own keys there if you use YouTube API features.
)

rem --- App dependencies, first run only ---
if not exist "node_modules\electron\" (
  echo.
  echo Installing app dependencies, first run only...
  call npm install --no-fund --no-audit
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

set "STREAM_PYTHON=%PY%"
echo.
echo Starting Castarro...
call npx electron . %*
if errorlevel 1 pause
exit /b %errorlevel%

:check_tool
if exist "desktop\resources\ffmpeg\%1.exe" (
  echo   [ok] %1 - bundled
  exit /b 0
)
where %1 >nul 2>nul && (
  echo   [ok] %1
  exit /b 0
)
echo   [missing] %1
echo     Install:  winget install Gyan.FFmpeg
echo     Or download: https://ffmpeg.org/download.html
set "MISSING=1"
exit /b 0
