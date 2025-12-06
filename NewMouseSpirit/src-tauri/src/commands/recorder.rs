use tauri::State;
use std::sync::{Arc, Mutex};
use std::sync::atomic::Ordering;
use crate::commands::models::RecordedEvent;
use crate::services::automation::AutomationManager;

pub struct RecorderState {
    pub manager: Arc<AutomationManager>,
}

#[tauri::command]
pub async fn start_recording(state: State<'_, RecorderState>) -> Result<(), String> {
    if state.manager.is_recording.load(Ordering::Relaxed) {
        return Err("Already recording".to_string());
    }

    // Clear previous events
    state.manager.recorded_events.lock().unwrap().clear();

    state.manager.is_recording.store(true, Ordering::Relaxed);
    println!("Recording started");
    Ok(())
}

#[tauri::command]
pub async fn stop_recording(state: State<'_, RecorderState>) -> Result<Vec<RecordedEvent>, String> {
    if !state.manager.is_recording.load(Ordering::Relaxed) {
        return Err("Not recording".to_string());
    }

    state.manager.is_recording.store(false, Ordering::Relaxed);
    println!("Recording stopped");

    let events = state.manager.recorded_events.lock().unwrap();
    Ok(events.clone())
}

#[tauri::command]
pub async fn play_macro(state: State<'_, RecorderState>, events: Vec<RecordedEvent>) -> Result<(), String> {
    if state.manager.is_playing.load(Ordering::Relaxed) {
        return Err("Already playing".to_string());
    }

    state.manager.is_playing.store(true, Ordering::Relaxed);
    let is_playing = state.manager.is_playing.clone();

    tokio::spawn(async move {
        println!("Playback started");
        for event in events {
            if !is_playing.load(Ordering::Relaxed) {
                break;
            }

            if let Some(delay) = event.delay {
                tokio::time::sleep(tokio::time::Duration::from_millis(delay)).await;
            }
            // Simulate event here using rdev
        }
        is_playing.store(false, Ordering::Relaxed);
        println!("Playback finished");
    });

    Ok(())
}

#[tauri::command]
pub async fn stop_playback(state: State<'_, RecorderState>) -> Result<(), String> {
    state.manager.is_playing.store(false, Ordering::Relaxed);
    Ok(())
}
