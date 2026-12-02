@echo off
setlocal
set PATH=%USERPROFILE%\.cargo\bin;C:\Program Files\nodejs;%PATH%
call "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
cd /d "%~dp0"
call npm run tauri build
endlocal
