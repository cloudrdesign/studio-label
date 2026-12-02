# Studio Label — version Tauri

Éditeur d'étiquettes A4 multi-formats, en fenêtre native Windows et macOS.

## À quoi sert ce dépôt

Il contient le **code source** de la version Tauri de Studio Label.
Le dossier `frontend/` reprend exactement l'interface web de l'application
(assets, polices, exports PDF/JPEG, CSS d'impression) : rien n'y est
spécifique à un système.

Le Rust de `src-tauri/` ne fait qu'ouvrir une fenêtre native qui affiche
`frontend/`. Aucun serveur HTTP, aucun port, aucune console.

## Structure

```
frontend/                  interface web (index.html, JS, CSS, polices)
src-tauri/                 configuration Tauri + application Rust
src-tauri/tauri.conf.json configuration de l'application
installer/                 installeur macOS (Rust) : copie dans Applications
tools/generate-guide.mjs   génération du guide PDF de l'application
delivery/                  notices de livraison client
.github/workflows/         CI GitHub Actions (Windows + macOS)
```

## Construire

### Windows

Prérequis : Node.js, Rust (`rustup`), Visual Studio Build Tools avec la
charge « Développement desktop en C++ » et le Windows SDK.

```
build-windows.cmd
```

Résultat : `src-tauri/target/release/bundle/nsis/Studio Label_1.0.0_x64-setup.exe`

### macOS

La compilation macOS doit être faite sur macOS (Xcode gratuit + Rust) :

```
npm ci
npm run tauri build
```

Résultat : `src-tauri/target/release/bundle/macos/Studio Label.app` et
`.../dmg/Studio Label_1.0.0_aarch64.dmg`

## GitHub Actions (gratuit)

`.github/workflows/build.yml` compile les deux plateformes et publie les
artefacts. La CI applique au bundle macOS une **signature ad-hoc**,
indispensable sur Apple Silicon où un binaire non signé est refusé.

## Livraison client

| Plateforme | Paquet | Contenu |
|---|---|---|
| Windows | `Studio_Label_Tauri_Windows.zip` | installateur + notice |
| macOS | `Studio_Label_Tauri_macOS.zip` | image disque `.dmg` + notice |

Installation macOS en trois gestes : ouvrir le `.dmg`, glisser
« Studio Label » vers « Applications », double-clic.

Si macOS refuse le premier lancement (contrôle de quarantaine) :
`Système > Confidentialité et sécurité > « Ouvrir quand même »`, ou
`xattr -dr com.apple.quarantine "/Applications/Studio Label.app"`.

## Guide PDF

```
node tools/generate-guide.mjs
```

Produit `Guide-d-utilisation-Studio-Label.pdf` (4 pages, logo Studio R
Design en couverture).

## Données

Le stockage local est propre à la version Tauri (dossier de données
système) : les planches d'une version antérieure, stockées dans le
navigateur, ne sont pas reprises. Exporter en JSON puis recharger via
« Charger ».

## Licence / contact

© 2026 Studio R Design — www.studiordesign.fr — contact@studiordesign.fr
