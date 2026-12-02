#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;

/// Ecrit le contenu (base64) dans le fichier choisi par l'utilisateur.
/// Commande invocation : sl_save_file
#[tauri::command]
fn sl_save_file(path: String, contents_b64: String) -> Result<(), String> {
    use base64::Engine;
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(contents_b64.as_bytes())
        .map_err(|e| e.to_string())?;
    fs::write(&path, &bytes).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![sl_save_file])
        .run(tauri::generate_context!())
        .expect("error while running Studio Label");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ecrit_le_fichier_a_partir_du_base64() {
        let path = std::env::temp_dir().join("studio_label_test_export.pdf");
        let _ = fs::remove_file(&path);
        let attendu = "Bonjour Studio Label";
        let b64 = "Qm9uam91ciBTdHVkaW8gTGFiZWw=";
        let res = sl_save_file(path.to_string_lossy().to_string(), b64.to_string());
        assert!(res.is_ok(), "echec de l'ecriture : {:?}", res);
        let lu = fs::read_to_string(&path).unwrap();
        assert_eq!(lu, attendu);
        let _ = fs::remove_file(&path);
    }
}
