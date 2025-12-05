use tauri::State;
use std::sync::{Arc, Mutex};
use crate::commands::models::ClickerSettings;
use crate::services::automation::AutomationManager;
use std::sync::atomic::Ordering;

// We wrap AutomationManager in a Mutex for Tauri state, though its internals use Atomics/Arc
pub struct ClickerState {
    pub manager: Arc<AutomationManager>,
}

#[tauri::command]
pub async fn start_clicker(state: State<'_, ClickerState>, settings: ClickerSettings) -> Result<(), String> {
    if state.manager.is_clicking.load(Ordering::Relaxed) {
        return Err("Clicker is already running".to_string());
    }

    state.manager.start_clicker_loop(settings);
    Ok(())
}

#[tauri::command]
pub async fn stop_clicker(state: State<'_, ClickerState>) -> Result<(), String> {
    state.manager.is_clicking.store(false, Ordering::Relaxed);
    Ok(())
}
