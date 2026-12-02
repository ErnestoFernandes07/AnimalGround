@echo off
cd /d "%~dp0.."
where node >nul 2>nul
if not errorlevel 1 goto run
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" simulador\app\server.cjs --open
  goto done
)
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node.exe" simulador\app\server.cjs --open
  goto done
)
echo Instale Node.js 22 ou mais recente. Depois abra este arquivo novamente.
goto done
:run
node simulador\app\server.cjs --open
:done
pause
