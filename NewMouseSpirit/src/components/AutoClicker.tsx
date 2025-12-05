import React, { useState } from 'react';
import type { ClickerSettings } from '../types';
import { invoke } from '@tauri-apps/api/core';
import { useI18n } from '../context/I18nContext';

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
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-colors">
        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          {t.clicker.interval}
        </label>
        <div className="relative">
          <input
            type="number"
            value={settings.interval}
            onChange={(e) => handleIntervalChange(parseInt(e.target.value) || 0)}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-lg text-gray-900 dark:text-gray-100"
          />
          <span className="absolute right-3 top-2.5 text-gray-400 text-sm">ms</span>
        </div>

        {/* Safety Warning */}
        {settings.interval < 40 && (
          <div className={`mt-2 flex items-center space-x-2 text-xs p-2 rounded-lg ${settings.interval < 4 ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400'}`}>
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>
              {settings.interval < 4
                ? "Extremely high speed! System freeze risk."
                : "High speed. Verify target app stability."}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Mouse Button */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-colors">
          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            {t.clicker.button}
          </label>
          <select
            value={settings.button}
            onChange={(e) => setSettings({...settings, button: e.target.value as any})}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none text-gray-900 dark:text-gray-100"
          >
            <option value="Left">{t.clicker.buttonLeft}</option>
            <option value="Right">{t.clicker.buttonRight}</option>
            <option value="Middle">{t.clicker.buttonMiddle}</option>
          </select>
        </div>

        {/* Repeat Type */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-colors">
          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            {t.clicker.mode}
          </label>
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setSettings({...settings, repeatType: 'Infinite'})}
              className={`flex-1 text-xs font-medium py-1.5 rounded transition-all ${
                settings.repeatType === 'Infinite'
                  ? 'bg-white dark:bg-gray-600 shadow text-indigo-600 dark:text-indigo-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {t.clicker.modeInfinite}
            </button>
            <button
              onClick={() => setSettings({...settings, repeatType: 'Count'})}
              className={`flex-1 text-xs font-medium py-1.5 rounded transition-all ${
                settings.repeatType === 'Count'
                  ? 'bg-white dark:bg-gray-600 shadow text-indigo-600 dark:text-indigo-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {t.clicker.modeCount}
            </button>
          </div>
        </div>
      </div>

      {/* Count Input (Conditional) */}
      <div className={`transition-all duration-300 overflow-hidden ${settings.repeatType === 'Count' ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-colors">
          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            {t.clicker.count}
          </label>
          <input
            type="number"
            value={settings.repeatCount}
            onChange={(e) => setSettings({...settings, repeatCount: Math.max(1, parseInt(e.target.value) || 0)})}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2">
        {!isRunning ? (
          <div className="space-y-2">
            <button
              onClick={startClicker}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-500/30 transform transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>{t.clicker.start}</span>
            </button>
            <p className="text-center text-xs text-gray-400 dark:text-gray-500">
              Hotkey: <span className="font-mono font-bold text-gray-600 dark:text-gray-400">F8</span>
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              onClick={stopClicker}
              className="w-full bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-2 border-red-100 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/50 font-bold py-3.5 px-4 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center space-x-2 animate-pulse"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"></path></svg>
              <span>{t.clicker.stop}</span>
            </button>
            <p className="text-center text-xs text-red-400 dark:text-red-300">
              Running... Press <span className="font-mono font-bold">F8</span> to stop
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
