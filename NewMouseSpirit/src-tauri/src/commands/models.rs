use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ClickerSettings {
    pub interval: u64,
    pub button: String,
    #[serde(rename = "repeatType")]
    pub repeat_type: String,
    #[serde(rename = "repeatCount")]
    pub repeat_count: u32,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct RandomizationSettings {
    pub enablePositionRandomization: bool,
    pub maxPositionOffset: i32,
    pub enableDelayRandomization: bool,
    pub minDelayMultiplier: f64,
    pub maxDelayMultiplier: f64,
    pub enableCurveRandomization: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct RecordedEvent {
    #[serde(rename = "type")]
    pub event_type: String,
    pub x: Option<f64>,
    pub y: Option<f64>,
    pub button: Option<String>,
    pub key: Option<String>,
    pub delay: Option<u64>,
}
