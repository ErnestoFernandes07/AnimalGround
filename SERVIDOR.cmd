@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 goto run
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server\index.cjs
  goto done
)
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node.exe" server\index.cjs
  goto done
)
echo Instale o Node.js 22 ou mais recente, ou execute: node server/index.cjs
goto done
:run
node server\index.cjs
:done
pause
