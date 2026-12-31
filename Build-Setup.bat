@echo off
cd /d "%~dp0"
rem keep all downloads next to the project, not on C:
set "npm_config_cache=%~dp0.cache\npm"
set "electron_config_cache=%~dp0.cache\electron"
set "ELECTRON_BUILDER_CACHE=%~dp0.cache\builder"
if not exist node_modules\electron-updater call npm install || goto :err
call npm run dist || goto :err
start "" dist
exit /b 0
:err
echo FAILED - send a photo of this window
pause
