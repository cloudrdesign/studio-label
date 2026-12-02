// Installeur Studio Label pour macOS.
//
// Objectif : installer l'application une seule fois dans le dossier
// Applications, supprimer l'attribut de quarantaine (bloquant pour macOS
// sur les fichiers telecharges) puis lancer l'application. Apres cela,
// le client ouvre simplement "Studio Label" depuis Applications, le Dock
// ou Spotlight, sans jamais rouvrir l'image disque.

use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

fn home_dir() -> PathBuf {
    env::var("HOME").map(PathBuf::from).unwrap_or_else(|_| PathBuf::from("/"))
}

fn resources_dir() -> PathBuf {
    let exe = env::current_exe().expect("chemin de l'executable");
    // .../Contents/MacOS/<binaire>
    exe.parent()
        .and_then(|p| p.parent())
        .map(|p| p.join("Resources"))
        .unwrap_or_else(|| PathBuf::from("."))
}

/// Racine du disque image (ou dossier) contenant l'installeur et l'application.
/// On remonte : Contents/MacOS -> Contents -> Installer.app -> racine.
fn bundle_root() -> PathBuf {
    let exe = env::current_exe().expect("chemin de l'executable");
    exe.parent()
        .and_then(|p| p.parent())
        .and_then(|p| p.parent())
        .and_then(|p| p.parent())
        .map(|p| p.to_path_buf())
        .unwrap_or_else(|| PathBuf::from("."))
}

fn run(program: &str, args: &[&str]) -> bool {
    Command::new(program)
        .args(args)
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|s| s.success())
        .unwrap_or(false)
}

fn clear_quarantine(path: &Path) {
    let p = path.to_string_lossy().to_string();
    run("xattr", &["-dr", "com.apple.quarantine", &p]);
}

fn copy_recursive(src: &Path, dest: &Path) -> bool {
    let s = src.to_string_lossy().to_string();
    let d = dest.to_string_lossy().to_string();
    if run("cp", &["-R", &s, &d]) {
        true
    } else {
        // Recopie de secours (le dossier peut deja exister)
        let _ = fs::remove_dir_all(dest);
        run("cp", &["-R", &s, &d])
    }
}

fn main() {
    let app_name = "Studio Label.app";

    // Recherche de l'application : a cote de l'installeur (image disque),
    // dans ses ressources, ou dans le dossier courant.
    let mut source: Option<PathBuf> = None;
    let mut candidates: Vec<PathBuf> = vec![
        bundle_root().join(app_name),
        resources_dir().join(app_name),
        PathBuf::from(app_name),
    ];
    let current = env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    for dir in [current.clone(), current.join("macos")] {
        candidates.push(dir.join(app_name));
    }
    for candidate in candidates {
        if candidate.is_dir() {
            source = Some(candidate);
            break;
        }
    }

    let source = match source {
        Some(s) => s,
        None => {
            eprintln!("Studio Label : application introuvable.");
            return;
        }
    };

    // 1. Levee de la quarantaine sur l'application source
    clear_quarantine(&source);

    // 2. Choix du dossier d'installation : /Applications si accessible,
    //    sinon le dossier Applications de l'utilisateur (sans droits admin).
    let mut candidates: Vec<PathBuf> = vec![PathBuf::from("/Applications")];
    candidates.push(home_dir().join("Applications"));

    let mut installed: Option<PathBuf> = None;
    for dir in candidates {
        if fs::create_dir_all(&dir).is_err() {
            continue;
        }
        let dest = dir.join(app_name);
        let _ = fs::remove_dir_all(&dest);
        if copy_recursive(&source, &dest) {
            installed = Some(dest);
            break;
        }
    }

    let dest = match installed {
        Some(d) => d,
        None => {
            eprintln!("Studio Label : installation impossible.");
            return;
        }
    };

    // 3. Levee de la quarantaine sur la copie installee
    clear_quarantine(&dest);

    // 4. Lancement de l'application installee
    let d = dest.to_string_lossy().to_string();
    run("open", &[&d]);
}
