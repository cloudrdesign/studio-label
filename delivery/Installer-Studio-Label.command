#!/bin/bash
# ---------------------------------------------------------------------------
#  Studio Label v1.0 - installation sur macOS (Apple Silicon / arm64)
#
#  Ce script :
#    1. leve l'attribut de quarantaine pose par macOS sur les fichiers
#       telecharges (c'est lui qui bloque l'ouverture) ;
#    2. copie l'application dans le dossier Applications ;
#    3. applique une signature locale gratuite ;
#    4. lance Studio Label.
#
#  APRES INSTALLATION, le client ouvre simplement « Studio Label » :
#  depuis Applications, depuis le Dock, ou avec Cmd + Espace.
#  L'image disque n'a plus jamais besoin d'etre ouverte.
#
#  IMPORTANT
#  macOS refuse d'ouvrir un script telecharge par le navigateur : seule
#  l'option « mettre a la corbeille » est proposee. Le script se lance donc
#  depuis le Terminal :
#
#      1. Cmd + Espace, tapez « Terminal », puis Entree
#      2. cd ~/Downloads/Studio_Label_Tauri_macOS
#      3. bash ./Installer-Studio-Label.command
#
#  (ou en une seule ligne depuis le dossier Downloads :)
#
#      cd ~/Downloads && bash Studio_Label_Tauri_macOS/Installer-Studio-Label.command
# ---------------------------------------------------------------------------

set -u

APP_NAME="Studio Label.app"

cd "$(dirname "$0")" || exit 1

# --- Localisation de l'application -------------------------------------------
find_app() {
  for candidate in \
    "./$APP_NAME" \
    "./macos/$APP_NAME" \
    "./Studio Label.app" \
    "./Installer Studio Label.app/Contents/Resources/$APP_NAME"; do
    if [ -d "$candidate" ]; then
      echo "$candidate"
      return 0
    fi
  done
  found=$(find . -maxdepth 6 -name "$APP_NAME" -type d 2>/dev/null | head -n 1)
  if [ -n "$found" ]; then
    echo "$found"
    return 0
  fi
  return 1
}

APP=$(find_app)
if [ -z "$APP" ]; then
  echo ""
  echo "Studio Label : application introuvable dans ce dossier."
  echo "Placez ce script dans le meme dossier que « $APP_NAME »."
  echo ""
  read -r -p "Appuyez sur Entree pour fermer."
  exit 1
fi

echo "Studio Label - installation"
echo "  Source : $APP"

# --- 1. Levee de la quarantaine --------------------------------------------
xattr -dr com.apple.quarantine "$APP" 2>/dev/null

# --- 2. Installation dans le dossier Applications ----------------------------
TARGET=""
for dir in "/Applications" "$HOME/Applications"; do
  mkdir -p "$dir" 2>/dev/null || continue
  DEST="$dir/$APP_NAME"
  rm -rf "$DEST" 2>/dev/null
  if cp -R "$APP" "$DEST" 2>/dev/null; then
    TARGET="$DEST"
    break
  fi
done

if [ -z "$TARGET" ]; then
  echo ""
  echo "Studio Label : installation impossible (dossier non accessible)."
  echo "Copiez manuellement « $APP_NAME » dans le dossier Applications."
  echo ""
  read -r -p "Appuyez sur Entree pour fermer."
  exit 1
fi

echo "  Installe dans : $TARGET"

# --- 3. Signature locale et quarantaine sur la copie installee --------------
if command -v codesign >/dev/null 2>&1; then
  codesign --force --sign - "$TARGET/Contents/MacOS/studio-label" 2>/dev/null
  codesign --force --deep --sign - "$TARGET" 2>/dev/null
fi
xattr -dr com.apple.quarantine "$TARGET" 2>/dev/null

# --- 4. Lancement ------------------------------------------------------------
open "$TARGET" 2>/dev/null

echo ""
echo "Studio Label est installe et lance."
echo "Desormais : double-clic sur « Studio Label » dans le dossier"
echo "Applications, ou clic sur son icone dans le Dock."
