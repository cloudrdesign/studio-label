#!/bin/bash
# Studio Label - ouverture sur macOS (100 % gratuit)
# Si le double-clic est refuse par macOS, ouvrez le Terminal et lancez :
#   bash ~/Downloads/Studio_Label_Tauri_macOS/Ouvrir-Studio-Label.command

cd "$(dirname "$0")" || exit 1
APP="Studio Label.app"

echo "Studio Label - preparation..."

# 1. Retirer la quarantaine ajoutee par macOS sur les fichiers telecharges
xattr -dr com.apple.quarantine "$APP" 2>/dev/null
xattr -d com.apple.quarantine "$0" 2>/dev/null

# 2. Signature locale ad-hoc (gratuite)
if command -v codesign >/dev/null 2>&1; then
  if [ -f "$APP/Contents/MacOS/studio-label" ]; then
    codesign --force --sign - "$APP/Contents/MacOS/studio-label" 2>/dev/null
  fi
  codesign --force --deep --sign - "$APP" 2>/dev/null && echo "Signature locale appliquee."
fi

# 3. Lancement
if [ -d "$APP" ]; then
  open "$APP"
  echo "Studio Label est lance."
else
  echo "Erreur : $APP est introuvable dans ce dossier."
  echo "Placez ce script dans le meme dossier que l'application."
  read -r -p "Appuyez sur Entree pour fermer."
fi
