use tauri::State;
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::time::sleep;
use crate::commands::models::ClickerSettings;

pub struct ClickerState {
    pub is_running: Arc<Mutex<bool>>,
}

impl ClickerState {
    pub fn new() -> Self {
        Self {
            is_running: Arc::new(Mutex::new(false)),
        }
    }
}

#[tauri::command]
pub async fn start_clicker(state: State<'_, ClickerState>, settings: ClickerSettings) -> Result<(), String> {
    let is_running = state.is_running.clone();
    {
        let mut running = is_running.lock().unwrap();
        if *running {
            return Err("Clicker is already running".to_string());
        }
        *running = true;
    }

    // Spawn a tokio task to handle clicking
    tokio::spawn(async move {
        // In a real app, we would use rdev or similar here.
        // For now, we simulate the loop.
        let mut count = 0;
        loop {
            {
                let running = is_running.lock().unwrap();
                if !*running {
                    break;
                }
            }

            // Simulate click
            // match settings.button.as_str() {
            //     "Left" => rdev::simulate(&rdev::EventType::ButtonPress(rdev::Button::Left)),
            //     "Right" => rdev::simulate(&rdev::EventType::ButtonPress(rdev::Button::Right)),
            //     "Middle" => rdev::simulate(&rdev::EventType::ButtonPress(rdev::Button::Middle)),
            //     _ => Ok(()),
            // };
            // rdev::simulate(&rdev::EventType::ButtonRelease(...));

            if settings.repeat_type == "Count" {
                count += 1;
                if count >= settings.repeat_count {
                    let mut running = is_running.lock().unwrap();
                    *running = false;
                    break;
                }
            }

            sleep(Duration::from_millis(settings.interval)).await;
        }
    });

    Ok(())
}

#[tauri::command]
pub async fn stop_clicker(state: State<'_, ClickerState>) -> Result<(), String> {
    let mut running = state.is_running.lock().unwrap();
    *running = false;
    Ok(())
}
