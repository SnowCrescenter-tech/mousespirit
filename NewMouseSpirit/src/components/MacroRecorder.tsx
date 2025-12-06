import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { RecordedEvent } from '../types/recorder';
import { useI18n } from '../context/I18nContext';
import { Play, Square, Circle, Save, FolderOpen, Terminal } from 'lucide-react';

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
      <div className="grid grid-cols-2 gap-4 mb-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={isPlaying}
            className="group relative overflow-hidden flex items-center justify-center space-x-2 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-bold py-3 px-4 rounded-2xl transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <Circle className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
            <span>{t.recorder.record}</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex items-center justify-center space-x-2 bg-red-500 text-white font-bold py-3 px-4 rounded-2xl transition-all animate-pulse shadow-lg shadow-red-500/30"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>{t.recorder.stop}</span>
          </button>
        )}

        {!isPlaying ? (
          <button
            onClick={startPlayback}
            disabled={isRecording || events.length === 0}
            className="group relative overflow-hidden flex items-center justify-center space-x-2 bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold py-3 px-4 rounded-2xl transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
          >
            <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
            <span>{t.recorder.play}</span>
          </button>
        ) : (
          <button
            onClick={stopPlayback}
            className="flex items-center justify-center space-x-2 bg-indigo-500 text-white font-bold py-3 px-4 rounded-2xl transition-all shadow-lg shadow-indigo-500/30"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>{t.recorder.stop}</span>
          </button>
        )}
      </div>

      {/* Events List */}
      <div className="flex-1 bg-gray-900 dark:bg-black rounded-2xl border border-gray-700/50 shadow-inner overflow-hidden flex flex-col font-mono text-sm">
        <div className="flex items-center justify-between px-4 py-2 bg-gray-800 dark:bg-gray-900 border-b border-gray-700/50">
          <div className="flex items-center space-x-2 text-gray-400">
            <Terminal className="w-3.5 h-3.5" />
            <span className="text-xs font-bold">{t.recorder.eventsLog}</span>
          </div>
          <span className="text-xs text-gray-500">{events.length} {t.recorder.lines}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar bg-opacity-50">
          {events.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-600 dark:text-gray-700 space-y-3">
              <Terminal className="w-12 h-12 opacity-20" />
              <p className="text-xs font-medium opacity-50">{t.recorder.noEvents}</p>
            </div>
          ) : (
            events.map((event, index) => (
              <div key={index} className="flex items-center text-gray-400 hover:text-gray-200 hover:bg-white/5 rounded px-2 py-1 transition-colors cursor-default group border-l-2 border-transparent hover:border-indigo-500">
                <span className="w-6 text-gray-600 text-xs select-none text-right mr-3 font-mono opacity-50">{index + 1}</span>
                <span className="text-indigo-400 font-bold mr-3 w-24">{event.type}</span>
                <div className="flex-1 flex space-x-3 text-xs">
                  {event.key && <span className="text-gray-500">key:<span className="text-yellow-400 font-bold ml-1">{event.key}</span></span>}
                  {event.button && <span className="text-gray-500">btn:<span className="text-green-400 font-bold ml-1">{event.button}</span></span>}
                  {(event.x !== undefined && event.y !== undefined) && <span className="text-gray-500">pos:<span className="text-cyan-400 font-mono ml-1">{event.x}, {event.y}</span></span>}
                </div>
                <span className="text-gray-600 text-xs group-hover:text-gray-500 transition-colors">+{event.delay}ms</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Script Actions */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <button className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-bold border border-gray-200 dark:border-gray-700 transition-all shadow-sm">
          <Save className="w-4 h-4" />
          <span>{t.recorder.save}</span>
        </button>
        <button className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-bold border border-gray-200 dark:border-gray-700 transition-all shadow-sm">
          <FolderOpen className="w-4 h-4" />
          <span>{t.recorder.load}</span>
        </button>
      </div>
    </div>
  );
};
