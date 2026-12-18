@echo off
title Actualizar y Publicar Sala de Juegos en GitHub
cd /d "%~dp0"

echo ========================================================
echo   PUBLICADOR AUTOMATICO A GITHUB - SALA DE JUEGOS
echo ========================================================
echo.

set /p msg="Ingresa una descripcion del cambio (presiona Enter para 'Actualizar sala de juegos'): "
if "%msg%"=="" set msg=Actualizar sala de juegos

echo.
echo [1/4] Guardando cambios en Git (rama main)...
git add -A
git commit -m "%msg%"
git push origin main

echo.
echo [2/4] Compilando version de produccion con Vite...
call npm.cmd run build
if errorlevel 1 (
  echo ERROR: fallo la compilacion de Vite. Se cancela la publicacion.
  pause
  exit /b 1
)

echo.
echo [3/4] Desplegando a GitHub Pages (rama gh-pages)...
cd dist
if not exist ".nojekyll" type nul > .nojekyll
copy ..\favicon.svg .\favicon.svg >nul 2>&1
git init >nul 2>&1
git checkout -b gh-pages >nul 2>&1
git add -A >nul 2>&1
git commit -m "Publicacion: %msg%" >nul 2>&1
git remote add origin https://github.com/Walthier/sala-de-juegos.git >nul 2>&1
git push -u origin gh-pages --force
if errorlevel 1 (
  cd ..
  echo ERROR: fallo al subir la rama gh-pages.
  pause
  exit /b 1
)
cd ..

echo.
echo [4/4] Limpiando carpeta temporal dist...
rmdir /s /q dist

echo.
echo ========================================================
echo   EXITO: Sala de Juegos actualizada en GitHub y en vivo!
echo   Web en vivo: https://walthier.github.io/sala-de-juegos/
echo   Repositorio: https://github.com/Walthier/sala-de-juegos
echo ========================================================
echo.
pause
