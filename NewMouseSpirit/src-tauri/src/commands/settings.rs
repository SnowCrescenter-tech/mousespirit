use tauri::State;
use std::sync::{Arc, Mutex};
use crate::commands::models::RandomizationSettings;

pub struct SettingsState {
    pub settings: Arc<Mutex<RandomizationSettings>>,
}

impl SettingsState {
    pub fn new() -> Self {
        Self {
            settings: Arc::new(Mutex::new(RandomizationSettings {
                enablePositionRandomization: true,
                maxPositionOffset: 5,
                enableDelayRandomization: true,
                minDelayMultiplier: 0.8,
                maxDelayMultiplier: 1.2,
                enableCurveRandomization: true,
            })),
        }
    }
}

#[tauri::command]
pub async fn update_settings(state: State<'_, SettingsState>, settings: RandomizationSettings) -> Result<(), String> {
    let mut s = state.settings.lock().unwrap();
    *s = settings;
    println!("Settings updated: {:?}", *s);
    Ok(())
}

#[tauri::command]
pub async fn get_settings(state: State<'_, SettingsState>) -> Result<RandomizationSettings, String> {
    let s = state.settings.lock().unwrap();
    Ok(s.clone())
}
