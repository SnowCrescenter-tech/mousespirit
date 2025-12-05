import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { RecordedEvent } from '../types/recorder';
import { useI18n } from '../context/I18nContext';

export const MacroRecorder: React.FC = () => {
  const { t } = useI18n();
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [events, setEvents] = useState<RecordedEvent[]>([]);

  const startRecording = async () => {
    setIsRecording(true);
    setEvents([]);
    try {
      await invoke('start_recording');
    } catch (e) {
      console.error(e);
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    try {
      const recordedEvents = await invoke<RecordedEvent[]>('stop_recording');
      setEvents(recordedEvents);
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
    } catch (e) {
      console.error(e);
      setIsPlaying(false);
    }
  };

  const stopPlayback = async () => {
    try {
      await invoke('stop_playback');
      setIsPlaying(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col h-[500px] animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* Controls */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={isPlaying}
            className="group flex items-center justify-center space-x-2 bg-white/50 hover:bg-white border border-red-200 text-red-600 font-semibold py-3 px-4 rounded-xl transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-3 h-3 rounded-full bg-red-500 group-hover:scale-110 transition-transform"></div>
            <span>{t.recorder.record}</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex items-center justify-center space-x-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold py-3 px-4 rounded-xl transition-all animate-pulse"
          >
            <div className="w-3 h-3 rounded bg-red-600"></div>
            <span>{t.recorder.stop}</span>
          </button>
        )}

        {!isPlaying ? (
          <button
            onClick={startPlayback}
            disabled={isRecording || events.length === 0}
            className="group flex items-center justify-center space-x-2 bg-white/50 hover:bg-white border border-indigo-200 text-indigo-600 font-semibold py-3 px-4 rounded-xl transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-indigo-500 border-b-[6px] border-b-transparent ml-1 group-hover:scale-110 transition-transform"></div>
            <span>{t.recorder.play}</span>
          </button>
        ) : (
          <button
            onClick={stopPlayback}
            className="flex items-center justify-center space-x-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-semibold py-3 px-4 rounded-xl transition-all"
          >
            <div className="w-3 h-3 rounded bg-indigo-600"></div>
            <span>{t.recorder.stop}</span>
          </button>
        )}
      </div>

      {/* Events List */}
      <div className="flex-1 bg-gray-900/90 backdrop-blur rounded-xl border border-gray-700/50 shadow-inner overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-2 bg-gray-800/50 border-b border-gray-700/50">
          <span className="text-xs font-mono text-gray-400">{t.recorder.eventsLog}</span>
          <span className="text-xs font-mono text-gray-500">{events.length} {t.recorder.lines}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 font-mono text-sm space-y-1 custom-scrollbar">
          {events.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2">
              <svg className="w-8 h-8 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
              <p className="text-xs opacity-50">{t.recorder.noEvents}</p>
            </div>
          ) : (
            events.map((event, index) => (
              <div key={index} className="flex items-center text-gray-300 hover:bg-white/5 rounded px-2 py-0.5 transition-colors cursor-default group">
                <span className="w-8 text-gray-600 text-xs select-none text-right mr-3">{index + 1}</span>
                <span className="text-indigo-400 font-bold mr-2 w-20">{event.type}</span>
                <div className="flex-1 flex space-x-2 text-xs text-gray-400">
                  {event.key && <span>key:<span className="text-yellow-300">{event.key}</span></span>}
                  {event.button && <span>btn:<span className="text-green-300">{event.button}</span></span>}
                  {(event.x !== undefined && event.y !== undefined) && <span>pos:<span className="text-cyan-300">{event.x},{event.y}</span></span>}
                </div>
                <span className="text-gray-600 text-xs group-hover:text-gray-400 transition-colors">+{event.delay}ms</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Script Actions */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <button className="py-2 px-4 rounded-lg bg-white/50 hover:bg-white text-gray-600 text-sm font-medium border border-gray-200 transition-all">
          {t.recorder.save}
        </button>
        <button className="py-2 px-4 rounded-lg bg-white/50 hover:bg-white text-gray-600 text-sm font-medium border border-gray-200 transition-all">
          {t.recorder.load}
        </button>
      </div>
    </div>
  );
};
