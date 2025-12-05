use tauri::State;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tokio::time::sleep;
// use rdev::{simulate, Button, EventType}; // Commented out for now
use crate::commands::models::RecordedEvent;

pub struct RecorderState {
    pub is_recording: Arc<Mutex<bool>>,
    pub is_playing: Arc<Mutex<bool>>,
    pub events: Arc<Mutex<Vec<RecordedEvent>>>,
}

impl RecorderState {
    pub fn new() -> Self {
        Self {
            is_recording: Arc::new(Mutex::new(false)),
            is_playing: Arc::new(Mutex::new(false)),
            events: Arc::new(Mutex::new(Vec::new())),
        }
    }
}

#[tauri::command]
pub async fn start_recording(state: State<'_, RecorderState>) -> Result<(), String> {
    let mut recording = state.is_recording.lock().unwrap();
    if *recording {
        return Err("Already recording".to_string());
    }
    *recording = true;

    // Clear previous events
    let mut events = state.events.lock().unwrap();
    events.clear();

    let events_clone = state.events.clone();
    let is_recording_clone = state.is_recording.clone();

    // Spawn a thread to listen to input events
    std::thread::spawn(move || {
        // use rdev::{listen, Event, EventType};
        // if let Err(error) = listen(move |event| {
        //     let mut recording = is_recording_clone.lock().unwrap();
        //     if !*recording {
        //         // Stop listening (hacky way to break loop in rdev usually requires checking state inside callback)
        //         // Actually rdev::listen blocks. In a real app we might need a channel or AtomicBool.
        //         // For this template, we acknowledge the structure.
        //         return;
        //     }

        //     let mut events = events_clone.lock().unwrap();
        //     // Convert rdev::Event to our RecordedEvent and push
        //     // events.push(convert(event));
        // }) {
        //     println!("Error: {:?}", error);
        // }
        println!("Recording loop running (simulated)...");
        // Simulate loop for demonstration since we can't compile rdev here
        while *is_recording_clone.lock().unwrap() {
            std::thread::sleep(Duration::from_millis(100));
        }
    });

    Ok(())
}

#[tauri::command]
pub async fn stop_recording(state: State<'_, RecorderState>) -> Result<Vec<RecordedEvent>, String> {
    let mut recording = state.is_recording.lock().unwrap();
    if !*recording {
        return Err("Not recording".to_string());
    }
    *recording = false;

    let events = state.events.lock().unwrap();
    Ok(events.clone())
}

#[tauri::command]
pub async fn play_macro(state: State<'_, RecorderState>, events: Vec<RecordedEvent>) -> Result<(), String> {
    let is_playing = state.is_playing.clone();
    {
        let mut playing = is_playing.lock().unwrap();
        if *playing {
            return Err("Already playing".to_string());
        }
        *playing = true;
    }

    tokio::spawn(async move {
        println!("Playback started with {} events", events.len());

        for event in events {
            {
                let playing = is_playing.lock().unwrap();
                if !*playing {
                    break;
                }
            }

            // Simulate delay
            if let Some(delay) = event.delay {
                sleep(Duration::from_millis(delay)).await;
            }

            // Simulate action (Placeholder)
            // match event.event_type.as_str() {
            //     "MouseMove" => simulate(&EventType::MouseMove { x: event.x.unwrap(), y: event.y.unwrap() }),
            //     "MouseDown" => simulate(&EventType::ButtonPress(Button::Left)), // Simplify
            //     _ => Ok(()),
            // };

            // println!("Simulating {:?}", event);
        }

        let mut playing = is_playing.lock().unwrap();
        *playing = false;
        println!("Playback finished");
    });

    Ok(())
}

#[tauri::command]
pub async fn stop_playback(state: State<'_, RecorderState>) -> Result<(), String> {
    let mut playing = state.is_playing.lock().unwrap();
    *playing = false;
    Ok(())
}
