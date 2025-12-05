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
      <div className="bg-white/50 rounded-xl p-4 border border-white/60 shadow-sm">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
          {t.clicker.interval}
        </label>
        <div className="relative">
          <input
            type="number"
            value={settings.interval}
            onChange={(e) => setSettings({...settings, interval: Math.max(1, parseInt(e.target.value) || 0)})}
            className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-lg"
          />
          <span className="absolute right-3 top-2.5 text-gray-400 text-sm">ms</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Mouse Button */}
        <div className="bg-white/50 rounded-xl p-4 border border-white/60 shadow-sm">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            {t.clicker.button}
          </label>
          <select
            value={settings.button}
            onChange={(e) => setSettings({...settings, button: e.target.value as any})}
            className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
          >
            <option value="Left">{t.clicker.buttonLeft}</option>
            <option value="Right">{t.clicker.buttonRight}</option>
            <option value="Middle">{t.clicker.buttonMiddle}</option>
          </select>
        </div>

        {/* Repeat Type */}
        <div className="bg-white/50 rounded-xl p-4 border border-white/60 shadow-sm">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            {t.clicker.mode}
          </label>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setSettings({...settings, repeatType: 'Infinite'})}
              className={`flex-1 text-xs font-medium py-1.5 rounded transition-all ${
                settings.repeatType === 'Infinite' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.clicker.modeInfinite}
            </button>
            <button
              onClick={() => setSettings({...settings, repeatType: 'Count'})}
              className={`flex-1 text-xs font-medium py-1.5 rounded transition-all ${
                settings.repeatType === 'Count' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.clicker.modeCount}
            </button>
          </div>
        </div>
      </div>

      {/* Count Input (Conditional) */}
      <div className={`transition-all duration-300 overflow-hidden ${settings.repeatType === 'Count' ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-white/50 rounded-xl p-4 border border-white/60 shadow-sm">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            {t.clicker.count}
          </label>
          <input
            type="number"
            value={settings.repeatCount}
            onChange={(e) => setSettings({...settings, repeatCount: Math.max(1, parseInt(e.target.value) || 0)})}
            className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2">
        {!isRunning ? (
          <button
            onClick={startClicker}
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-500/30 transform transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <span>{t.clicker.start}</span>
          </button>
        ) : (
          <button
            onClick={stopClicker}
            className="w-full bg-red-50 text-red-600 border-2 border-red-100 hover:bg-red-100 font-bold py-3.5 px-4 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center space-x-2 animate-pulse"
          >
            <span>{t.clicker.stop}</span>
          </button>
        )}
      </div>
    </div>
  );
};
