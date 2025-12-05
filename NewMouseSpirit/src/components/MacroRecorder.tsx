import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { RecordedEvent } from '../types/recorder';

export const MacroRecorder: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [events, setEvents] = useState<RecordedEvent[]>([]);

  const startRecording = async () => {
    setIsRecording(true);
    setEvents([]); // Clear previous recording
    try {
      await invoke('start_recording');
      console.log('Started recording');
    } catch (e) {
      console.error(e);
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    try {
      const recordedEvents = await invoke<RecordedEvent[]>('stop_recording');
      setEvents(recordedEvents);
      console.log('Stopped recording');
      setIsRecording(false);
    } catch (e) {
      console.error(e);
    }
  };

  const startPlayback = async () => {
    if (events.length === 0) return;
    setIsPlaying(true);
    try {
      await invoke('play_macro', { events });
      console.log('Started playback');
    } catch (e) {
      console.error(e);
      setIsPlaying(false);
    }
  };

  const stopPlayback = async () => {
    try {
      await invoke('stop_playback');
      console.log('Stopped playback');
      setIsPlaying(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Macro Recorder</h2>
        <span className="text-sm text-gray-500">{events.length} events</span>
      </div>

      <div className="flex space-x-2">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={isPlaying}
            className="flex-1 bg-red-500 text-white font-bold py-2 px-4 rounded hover:bg-red-600 disabled:opacity-50"
          >
            Record
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex-1 bg-gray-600 text-white font-bold py-2 px-4 rounded hover:bg-gray-700"
          >
            Stop Rec
          </button>
        )}

        {!isPlaying ? (
          <button
            onClick={startPlayback}
            disabled={isRecording || events.length === 0}
            className="flex-1 bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Play
          </button>
        ) : (
          <button
            onClick={stopPlayback}
            className="flex-1 bg-gray-600 text-white font-bold py-2 px-4 rounded hover:bg-gray-700"
          >
            Stop Play
          </button>
        )}
      </div>

      <div className="border rounded p-2 h-64 bg-gray-50 overflow-y-auto font-mono text-sm">
        {events.length === 0 ? (
          <p className="text-gray-500 text-center mt-20">Recorded actions will appear here...</p>
        ) : (
          <ul className="space-y-1">
            {events.map((event, index) => (
              <li key={index} className="border-b border-gray-100 last:border-0 pb-1">
                <span className="font-bold text-gray-700">{index + 1}.</span> {event.type}
                {event.key && <span className="text-blue-600"> [{event.key}]</span>}
                {event.button && <span className="text-green-600"> [{event.button}]</span>}
                {(event.x !== undefined && event.y !== undefined) && <span className="text-gray-500"> ({event.x}, {event.y})</span>}
                <span className="text-gray-400 float-right">{event.delay}ms</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex space-x-2 pt-2 border-t">
        <button className="flex-1 px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-700">Save Script</button>
        <button className="flex-1 px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-700">Load Script</button>
      </div>
    </div>
  );
};
