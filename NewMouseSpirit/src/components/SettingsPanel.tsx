import React, { useState, useEffect } from 'react';
import type { RandomizationSettings } from '../types/settings';
import { invoke } from '@tauri-apps/api/core';
import { useI18n } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';

export const SettingsPanel: React.FC = () => {
  const { t, language, setLanguage } = useI18n();
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<RandomizationSettings>({
    enablePositionRandomization: true,
    maxPositionOffset: 5,
    enableDelayRandomization: true,
    minDelayMultiplier: 0.8,
    maxDelayMultiplier: 1.2,
    enableCurveRandomization: true,
  });

  useEffect(() => {
    invoke<RandomizationSettings>('get_settings').then(setSettings).catch(console.error);
  }, []);

  const updateSettings = (newSettings: RandomizationSettings) => {
    setSettings(newSettings);
    invoke('update_settings', { settings: newSettings });
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}
    >
      <span className="sr-only">Use setting</span>
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
      />
    </button>
  );

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* Theme Switcher Card */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-5 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Theme / 主题</h3>
          </div>
          <div className="flex space-x-2 bg-gray-200 dark:bg-gray-700 rounded-full p-1">
            <button
              onClick={() => setTheme('light')}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${theme === 'light' ? 'bg-white text-indigo-600 shadow' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${theme === 'dark' ? 'bg-gray-600 text-white shadow' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Dark
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${theme === 'system' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-white shadow' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Auto
            </button>
          </div>
        </div>
      </div>

      {/* Language Switcher Card */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-5 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{t.settings.language}</h3>
          </div>
          <div className="flex space-x-2 bg-gray-200 dark:bg-gray-700 rounded-full p-1">
            <button
              onClick={() => setLanguage('zh')}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${language === 'zh' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow' : 'text-gray-600 dark:text-gray-300'}`}
            >
              中文
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${language === 'en' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow' : 'text-gray-600 dark:text-gray-300'}`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Position Randomization Card */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-5 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{t.settings.positionJitter}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t.settings.positionJitterDesc}</p>
          </div>
          <Toggle
            checked={settings.enablePositionRandomization}
            onChange={(v) => updateSettings({...settings, enablePositionRandomization: v})}
          />
        </div>

        <div className={`transition-all duration-300 overflow-hidden ${settings.enablePositionRandomization ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="pt-2">
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
              <span>{t.settings.offset}</span>
              <span>{settings.maxPositionOffset}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={settings.maxPositionOffset}
              onChange={(e) => updateSettings({...settings, maxPositionOffset: parseInt(e.target.value)})}
              className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Delay Randomization Card */}
      <div className="bg-white/50 rounded-xl p-5 border border-white/60 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-800">{t.settings.humanizedDelay}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{t.settings.humanizedDelayDesc}</p>
          </div>
          <Toggle
            checked={settings.enableDelayRandomization}
            onChange={(v) => updateSettings({...settings, enableDelayRandomization: v})}
          />
        </div>

        <div className={`transition-all duration-300 overflow-hidden ${settings.enableDelayRandomization ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{t.settings.minMultiplier}</span>
                <span>{settings.minDelayMultiplier.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={settings.minDelayMultiplier}
                onChange={(e) => updateSettings({...settings, minDelayMultiplier: parseFloat(e.target.value)})}
                className="w-full"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{t.settings.maxMultiplier}</span>
                <span>{settings.maxDelayMultiplier.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.05"
                value={settings.maxDelayMultiplier}
                onChange={(e) => updateSettings({...settings, maxDelayMultiplier: parseFloat(e.target.value)})}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Curve Randomization Card */}
      <div className="bg-white/50 rounded-xl p-5 border border-white/60 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-800">{t.settings.bezierMovement}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{t.settings.bezierMovementDesc}</p>
          </div>
          <Toggle
            checked={settings.enableCurveRandomization}
            onChange={(v) => updateSettings({...settings, enableCurveRandomization: v})}
          />
        </div>
      </div>
    </div>
  );
};
