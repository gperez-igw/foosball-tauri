// Foosball Tauri — Rust layer
// Responsibilities:
//  1. Register tauri-plugin-store (secure token storage)
//  2. Register tauri-plugin-opener (system browser for SSO)
//  3. Register tauri-plugin-deep-link on mobile + emit 'auth-callback' event to frontend

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init());

    #[cfg(mobile)]
    let builder = {
        use tauri_plugin_deep_link::DeepLinkExt;
        builder.plugin(tauri_plugin_deep_link::init()).setup(|app| {
            let handle = app.handle().clone();
            app.deep_link().on_open_url(move |event| {
                for url in event.urls() {
                    let url_str = url.to_string();
                    let _ = handle.emit("auth-callback", url_str);
                }
            });
            Ok(())
        })
    };

    builder
        .invoke_handler(tauri::generate_handler![])
        .run(tauri::generate_context!())
        .expect("error while running foosball application");
}
