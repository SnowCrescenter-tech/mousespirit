mod commands;
mod services;

use std::sync::Arc;
use commands::clicker::{ClickerState, start_clicker, stop_clicker};
use commands::recorder::{RecorderState, start_recording, stop_recording, play_macro, stop_playback};
use commands::settings::{SettingsState, update_settings, get_settings};
use services::automation::AutomationManager;

fn main() {
    // Initialize the shared AutomationManager
    let manager = Arc::new(AutomationManager::new());

    // Start the persistent input listener (for hotkeys)
    manager.start_input_listener();

    tauri::Builder::default()
        .manage(ClickerState { manager: manager.clone() })
        .manage(RecorderState { manager: manager.clone() })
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
