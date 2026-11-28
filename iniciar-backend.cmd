@echo off
setlocal
cd /d "%~dp0"
set "PATH=%~dp0..\node-portable;%PATH%"
call npm.cmd run dev
