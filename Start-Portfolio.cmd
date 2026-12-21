@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto missing
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" || goto missing
where npm >nul 2>&1 || goto missing
if not exist node_modules\.bin\next.cmd (
  echo Installing dependencies from the project lockfile. Internet required.
  call npm ci --no-audit --no-fund || goto failed
)
echo Open http://127.0.0.1:3000 when Next.js shows Ready. Press Ctrl+C to stop.
call npm run dev -- -H 127.0.0.1 -p 3000
if errorlevel 1 goto failed
exit /b 0
:missing
echo Install Node.js 22 or newer with npm, then reopen this file.
pause
exit /b 1
:failed
echo Startup failed. Check the message above. See README.md for manual setup.
pause
exit /b 1
