#[cfg(target_os = "windows")]
fn start_tts_server() {
    use std::os::windows::process::CommandExt;
    let _ = std::process::Command::new("node")
        .arg("tts-server.mjs")
        .current_dir(r"C:\Users\mbt24\OneDrive\Desktop\LINGORA\apps\web")
        .creation_flags(0x08000000)
        .spawn();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|_app| {
            #[cfg(target_os = "windows")]
            start_tts_server();
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
