@echo off
setlocal
rem ---------------------------------------------------------------------------
rem  Studio Label - installation silencieuse sur Windows
rem
rem  Placez ce script dans le meme dossier que "Studio Label_1.0.0_x64-setup.exe"
rem  et double-cliquez dessus.
rem ---------------------------------------------------------------------------

cd /d "%~dp0"

set "INSTALLER=Studio Label_1.0.0_x64-setup.exe"

if not exist "%INSTALLER%" (
  echo Studio Label : installateur introuvable.
  echo Placez ce script dans le meme dossier que "%INSTALLER%".
  pause
  exit /b 1
)

echo Studio Label - installation en cours...

rem /S = installation silencieuse
start "" /wait "%INSTALLER%" /S

rem Petite pause le temps que l'installation se termine
timeout /t 3 /nobreak >nul

rem Lancement de l'application installee
if exist "%ProgramFiles%\Studio Label\studio-label.exe" (
  start "" "%ProgramFiles%\Studio Label\studio-label.exe"
) else (
  echo Installation terminee.
  echo Vous pouvez lancer Studio Label depuis le menu Demarrer.
)

echo Studio Label est installe.
echo Desormais : ouvrez Studio Label depuis le menu Demarrer ou le bureau.
endlocal
