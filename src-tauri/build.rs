fn main() {
    // The page is served from http://127.0.0.1, a remote origin to Tauri: its calls to our own commands
    // pass only when they're declared here and allowed in capabilities/default.json.
    let manifest = tauri_build::AppManifest::new().commands(&["check_update", "install_update"]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest)).expect("tauri build");
}
