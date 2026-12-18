@echo off
title Servidor Sala de Juegos - Kevin Martinez
cd /d "%~dp0"

if not exist "node_modules" (
  echo Instalando dependencias por primera vez...
  call npm.cmd install
  if errorlevel 1 (
    echo Error al instalar dependencias.
    pause
    exit /b 1
  )
)

echo Iniciando servidor Vite de Sala de Juegos en el navegador...
call npm.cmd run dev -- --open
pause
