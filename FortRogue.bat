@echo off
setlocal
title FortRogue

python --version >nul 2>&1
if errorlevel 1 (
  py -3 "%~dp0game\launch.py"
) else (
  python "%~dp0game\launch.py"
)
if errorlevel 1 (
  pause
  exit /b 1
)
