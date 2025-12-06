import React, { useState } from 'react';
import type { ClickerSettings } from '../types';
import { invoke } from '@tauri-apps/api/core';
import { useI18n } from '../context/I18nContext';
import { AlertTriangle, Clock, MousePointer, Repeat, Play, Square } from 'lucide-react';

export const AutoClicker: React.FC = () => {
  const { t } = useI18n();
  const [settings, setSettings] = useState<ClickerSettings>({
    interval: 1000,
    button: 'Left',
    repeatType: 'Infinite',
    repeatCount: 10,
  });
  const [isRunning, setIsRunning] = useState(false);

  const handleIntervalChange = (val: number) => {
    // Safety restriction: 0ms is unsafe/impossible for most loops without freezing
    const safeVal = Math.max(1, val);
    setSettings({ ...settings, interval: safeVal });
  };

  const startClicker = async () => {
    setIsRunning(true);
    try {
      await invoke('start_clicker', { settings });
    } catch (e) {
      console.error(e);
      setIsRunning(false);
    }
  };

  const stopClicker = async () => {
    try {
      await invoke('stop_clicker');
      setIsRunning(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* Timing Control */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
        <label className="flex items-center space-x-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          <Clock className="w-3.5 h-3.5" />
          <span>{t.clicker.interval}</span>
        </label>
        <div className="relative">
          <input
            type="number"
            value={settings.interval}
            onChange={(e) => handleIntervalChange(parseInt(e.target.value) || 0)}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-xl text-gray-900 dark:text-gray-100 shadow-inner"
          />
          <span className="absolute right-4 top-3.5 text-gray-400 text-sm font-medium">ms</span>
        </div>

        {/* Safety Warning */}
        {settings.interval < 40 && (
          <div className={`mt-3 flex items-start space-x-2 text-xs p-3 rounded-lg border ${
            settings.interval < 4
              ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300 border-red-200 dark:border-red-800'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300 border-amber-200 dark:border-amber-800'
          }`}>
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="leading-tight">
              {settings.interval < 4
                ? "Extremely high speed! Risk of system freeze. Use global hotkey (F8) to stop."
                : "High speed clicking. Ensure target application can handle this rate."}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Mouse Button */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
          <label className="flex items-center space-x-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            <MousePointer className="w-3.5 h-3.5" />
            <span>{t.clicker.button}</span>
          </label>
          <div className="relative">
            <select
              value={settings.button}
              onChange={(e) => setSettings({...settings, button: e.target.value as any})}
              className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none text-gray-900 dark:text-gray-100 shadow-sm cursor-pointer"
            >
              <option value="Left">{t.clicker.buttonLeft}</option>
              <option value="Right">{t.clicker.buttonRight}</option>
              <option value="Middle">{t.clicker.buttonMiddle}</option>
            </select>
            <div className="absolute right-3 top-3 pointer-events-none text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>

        {/* Repeat Type */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
          <label className="flex items-center space-x-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            <Repeat className="w-3.5 h-3.5" />
            <span>{t.clicker.mode}</span>
          </label>
          <div className="flex bg-gray-100 dark:bg-gray-900/50 rounded-lg p-1">
            <button
              onClick={() => setSettings({...settings, repeatType: 'Infinite'})}
              className={`flex-1 text-xs font-medium py-2 rounded-md transition-all ${
                settings.repeatType === 'Infinite'
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400 ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {t.clicker.modeInfinite}
            </button>
            <button
              onClick={() => setSettings({...settings, repeatType: 'Count'})}
              className={`flex-1 text-xs font-medium py-2 rounded-md transition-all ${
                settings.repeatType === 'Count'
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400 ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {t.clicker.modeCount}
            </button>
          </div>
        </div>
      </div>

      {/* Count Input (Conditional) */}
      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${settings.repeatType === 'Count' ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-colors">
          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            {t.clicker.count}
          </label>
          <input
            type="number"
            value={settings.repeatCount}
            onChange={(e) => setSettings({...settings, repeatCount: Math.max(1, parseInt(e.target.value) || 0)})}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2">
        {!isRunning ? (
          <div className="space-y-3">
            <button
              onClick={startClicker}
              className="w-full group relative overflow-hidden bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-500/30 transform transition-all active:scale-[0.98] flex items-center justify-center space-x-3"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <Play className="w-5 h-5 fill-current" />
              <span className="text-lg tracking-wide">{t.clicker.start}</span>
            </button>
            <p className="text-center text-xs text-gray-400 dark:text-gray-500 flex items-center justify-center gap-1.5">
              <span>Hotkey:</span>
              <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-gray-500 dark:text-gray-400 font-mono font-bold text-xs">F8</kbd>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={stopClicker}
              className="w-full relative overflow-hidden bg-red-500 text-white hover:bg-red-400 border border-red-400 font-bold py-4 px-6 rounded-2xl shadow-lg shadow-red-500/30 transform transition-all active:scale-[0.98] flex items-center justify-center space-x-3 animate-pulse-slow ring-4 ring-red-500/20"
            >
              <Square className="w-5 h-5 fill-current" />
              <span className="text-lg tracking-wide">{t.clicker.stop}</span>
            </button>
            <p className="text-center text-xs text-red-500 dark:text-red-400 font-medium flex items-center justify-center gap-1.5">
              <span>Running... Press</span>
              <kbd className="px-2 py-0.5 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded text-red-600 dark:text-red-300 font-mono font-bold text-xs">F8</kbd>
              <span>to stop</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
