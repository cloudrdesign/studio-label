STUDIO LABEL v1.0 — VERSION TAURI (Windows + macOS)
=====================================================

Cette version utilise Tauri 2 : le même interface web (dossier frontend)
est embarquée dans une fenêtre native, sans serveur local ni port 47832.

AVANTAGES
---------
- Un seul code source pour Windows et macOS.
- Binaire léger (installateur Windows ~15 Mo).
- Pas de fenêtre console, pas de heartbeat, pas de conflit de port.
- Interface, exports PDF/JPEG, polices japonaises et impression identiques.

STRUCTURE
---------
  frontend/                 Assets web (index.html, JS, CSS, polices)
  src-tauri/                Projet Rust (configuration et binaire)
  src-tauri/tauri.conf.json Configuration de l'application
  build-windows.cmd         Build Windows (VS Build Tools + Rust requis)
  .github/workflows/build.yml  CI gratuite GitHub Actions (Windows + macOS)

BUILD WINDOWS (local)
---------------------
Prérequis : Node.js, Rust (rustup), Visual Studio Build Tools avec
« Développement desktop en C++ » et Windows SDK.
Exécuter build-windows.cmd. Résultat :
  src-tauri/target/release/bundle/nsis/Studio Label_1.0.0_x64-setup.exe

BUILD MACOS
-----------
La compilation macOS doit se faire sur macOS (ou via GitHub Actions,
workflow fourni). Sur un Mac avec Xcode (gratuit) et Rust :

  npm ci
  npm run tauri build

Résultat : bundle .app et .dmg dans src-tauri/target/release/bundle/.

Si macOS affiche « développeur non identifié », appliquer gratuitement :

  codesign --force --deep --sign - "Studio Label.app"
  xattr -d com.apple.quarantine "Studio Label.app"

DONNEES
-------
Le stockage local change d'origine par rapport aux versions SEA :
les planches sauvegardées dans le navigateur ne sont pas transférées.
Exportez vos planches en JSON depuis l'ancienne version, puis rechargez-
les dans la version Tauri via « Charger ».

Les deux autres versions (SEA Windows et SEA macOS) restent inchangées.
