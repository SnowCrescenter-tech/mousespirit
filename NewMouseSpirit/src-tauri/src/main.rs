mod commands;
use commands::clicker::{ClickerState, start_clicker, stop_clicker};
use commands::recorder::{RecorderState, start_recording, stop_recording, play_macro, stop_playback};
use commands::settings::{SettingsState, update_settings, get_settings};

fn main() {
    tauri::Builder::default()
        .manage(ClickerState::new())
        .manage(RecorderState::new())
        .manage(SettingsState::new())
        .invoke_handler(tauri::generate_handler![
            start_clicker,
            stop_clicker,
            start_recording,
            stop_recording,
            play_macro,
            stop_playback,
            update_settings,
            get_settings
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
