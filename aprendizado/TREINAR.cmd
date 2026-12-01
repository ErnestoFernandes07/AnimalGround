@echo off
cd /d "%~dp0.."
node aprendizado/treinar.cjs --publish %*
pause
