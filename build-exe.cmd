@echo off
setlocal
title Gerar EXE - Secretaria de Igreja
echo.
echo ============================================================
echo  GERADOR DO INSTALADOR .EXE - SECRETARIA DE IGREJA
echo ============================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo ERRO: Node.js nao encontrado.
  echo Instale o Node.js LTS em https://nodejs.org/ e execute novamente.
  pause
  exit /b 1
)

echo Instalando dependencias do empacotador Electron...
call npm install
if errorlevel 1 goto erro

echo Gerando instalador Windows e versao portatil em /release...
call npx electron-builder --win nsis portable --x64
if errorlevel 1 goto erro

echo.
echo Pronto! Veja a pasta release.
echo Voce tera um instalador .exe e uma versao portatil .exe.
pause
exit /b 0

:erro
echo.
echo Ocorreu um erro no processo. Verifique as mensagens acima.
pause
exit /b 1
