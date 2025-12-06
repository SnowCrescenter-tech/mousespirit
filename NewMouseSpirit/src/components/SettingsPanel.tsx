import React, { useState, useEffect } from 'react';
import type { RandomizationSettings } from '../types/settings';
import { invoke } from '@tauri-apps/api/core';
import { useI18n } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { Palette, Globe, Shuffle, Clock, Activity } from 'lucide-react';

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
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 pb-6">

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Theme Switcher Card */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
          <div className="flex flex-col gap-3">
            <div className="flex items-center space-x-2 text-gray-800 dark:text-gray-200">
              <Palette className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold">Theme</h3>
            </div>
            <div className="flex bg-gray-100 dark:bg-gray-900/50 rounded-lg p-1">
              {['light', 'dark', 'system'].map((th) => (
                <button
                  key={th}
                  onClick={() => setTheme(th as any)}
                  className={`flex-1 py-1.5 text-xs rounded-md font-medium transition-all ${
                    theme === th
                      ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {th.charAt(0).toUpperCase() + th.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Language Switcher Card */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
          <div className="flex flex-col gap-3">
            <div className="flex items-center space-x-2 text-gray-800 dark:text-gray-200">
              <Globe className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold">{t.settings.language}</h3>
            </div>
            <div className="flex bg-gray-100 dark:bg-gray-900/50 rounded-lg p-1">
              {[
                { id: 'zh', label: '中文' },
                { id: 'en', label: 'English' }
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setLanguage(lang.id as any)}
                  className={`flex-1 py-1.5 text-xs rounded-md font-medium transition-all ${
                    language === lang.id
                      ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent my-4"></div>

      {/* Position Randomization Card */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-5 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
              <Shuffle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{t.settings.positionJitter}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t.settings.positionJitterDesc}</p>
            </div>
          </div>
          <Toggle
            checked={settings.enablePositionRandomization}
            onChange={(v) => updateSettings({...settings, enablePositionRandomization: v})}
          />
        </div>

        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${settings.enablePositionRandomization ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="pt-2 pl-12 pr-2">
            <div className="flex justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
              <span>{t.settings.offset}</span>
              <span className="text-indigo-600 dark:text-indigo-400">{settings.maxPositionOffset}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={settings.maxPositionOffset}
              onChange={(e) => updateSettings({...settings, maxPositionOffset: parseInt(e.target.value)})}
              className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer h-1.5"
            />
          </div>
        </div>
      </div>

      {/* Delay Randomization Card */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-5 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{t.settings.humanizedDelay}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t.settings.humanizedDelayDesc}</p>
            </div>
          </div>
          <Toggle
            checked={settings.enableDelayRandomization}
            onChange={(v) => updateSettings({...settings, enableDelayRandomization: v})}
          />
        </div>

        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${settings.enableDelayRandomization ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="space-y-6 pt-2 pl-12 pr-2">
            <div>
              <div className="flex justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                <span>{t.settings.minMultiplier}</span>
                <span className="text-blue-600 dark:text-blue-400">{settings.minDelayMultiplier.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={settings.minDelayMultiplier}
                onChange={(e) => updateSettings({...settings, minDelayMultiplier: parseFloat(e.target.value)})}
                className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer h-1.5"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                <span>{t.settings.maxMultiplier}</span>
                <span className="text-blue-600 dark:text-blue-400">{settings.maxDelayMultiplier.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.05"
                value={settings.maxDelayMultiplier}
                onChange={(e) => updateSettings({...settings, maxDelayMultiplier: parseFloat(e.target.value)})}
                className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer h-1.5"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Curve Randomization Card */}
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-5 border border-white/60 dark:border-gray-700/50 shadow-sm transition-all hover:shadow-md group">
        <div className="flex items-center justify-between">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
              <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{t.settings.bezierMovement}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t.settings.bezierMovementDesc}</p>
            </div>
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
