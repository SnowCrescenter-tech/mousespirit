use std::sync::{Arc, Mutex};
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::Duration;
use crate::commands::models::{ClickerSettings, RecordedEvent};

// A unified state manager for all automation tasks
pub struct AutomationManager {
    // Clicker state
    pub is_clicking: Arc<AtomicBool>,

    // Recorder state
    pub is_recording: Arc<AtomicBool>,
    pub is_playing: Arc<AtomicBool>,
    pub recorded_events: Arc<Mutex<Vec<RecordedEvent>>>,
}

impl AutomationManager {
    pub fn new() -> Self {
        Self {
            is_clicking: Arc::new(AtomicBool::new(false)),
            is_recording: Arc::new(AtomicBool::new(false)),
            is_playing: Arc::new(AtomicBool::new(false)),
            recorded_events: Arc::new(Mutex::new(Vec::new())),
        }
    }

    // Start the global input listener in a background thread
    // This thread persists for the app lifetime to handle hotkeys and recording
    pub fn start_input_listener(&self) {
        let is_clicking = self.is_clicking.clone();
        let is_recording = self.is_recording.clone();
        let recorded_events = self.recorded_events.clone();

        thread::spawn(move || {
            // Uncomment the following lines when rdev is available
            /*
            if let Err(error) = rdev::listen(move |event| {
                // 1. Hotkey Handling (e.g., F8 to Toggle Clicker)
                match event.event_type {
                    rdev::EventType::KeyPress(rdev::Key::F8) => {
                        // Toggle clicking state
                        let current = is_clicking.load(Ordering::Relaxed);
                        is_clicking.store(!current, Ordering::Relaxed);
                        println!("Global Hotkey F8: Clicker state toggled to {}", !current);
                        return;
                    }
                    _ => {}
                }

                // 2. Recording Handling
                if is_recording.load(Ordering::Relaxed) {
                    // Filter out our own simulated events if possible, or just log everything
                    // Convert rdev::Event to RecordedEvent and push
                    // let converted = convert_event(event);
                    // recorded_events.lock().unwrap().push(converted);
                }
            }) {
                println!("Error: {:?}", error);
            }
            */

            // Simulation loop for development environment
            println!("Input listener started (simulated)");
            loop {
                thread::sleep(Duration::from_secs(1));
            }
        });
    }

    pub fn start_clicker_loop(&self, settings: ClickerSettings) {
        self.is_clicking.store(true, Ordering::Relaxed);
        let is_clicking = self.is_clicking.clone();

        thread::spawn(move || {
            println!("Clicker loop started");
            let mut count = 0;

            while is_clicking.load(Ordering::Relaxed) {
                // Check stop condition for Count mode
                if settings.repeat_type == "Count" && count >= settings.repeat_count {
                    is_clicking.store(false, Ordering::Relaxed);
                    break;
                }

                // Simulate Click
                /*
                match settings.button.as_str() {
                    "Left" => {
                        rdev::simulate(&rdev::EventType::ButtonPress(rdev::Button::Left)).ok();
                        thread::sleep(Duration::from_millis(50)); // Hold time
                        rdev::simulate(&rdev::EventType::ButtonRelease(rdev::Button::Left)).ok();
                    },
                    // ... other buttons
                    _ => {}
                }
                */
                // println!("Click!"); // Debug

                if settings.repeat_type == "Count" {
                    count += 1;
                }

                thread::sleep(Duration::from_millis(settings.interval));
            }
            println!("Clicker loop stopped");
        });
    }
}
