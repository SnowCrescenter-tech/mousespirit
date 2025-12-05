import React, { useState, useEffect } from 'react';
import type { RandomizationSettings } from '../types/settings';
import { invoke } from '@tauri-apps/api/core';

export const SettingsPanel: React.FC = () => {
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

  return (
    <div className="p-4 bg-white rounded-lg shadow space-y-6">
      <h2 className="text-xl font-bold">Settings</h2>

      {/* Position Randomization */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-medium text-gray-700">Position Randomization</label>
          <input
            type="checkbox"
            checked={settings.enablePositionRandomization}
            onChange={(e) => updateSettings({...settings, enablePositionRandomization: e.target.checked})}
            className="h-5 w-5 text-blue-600 rounded"
          />
        </div>

        {settings.enablePositionRandomization && (
          <div className="pl-4 border-l-2 border-gray-200">
            <label className="block text-sm text-gray-600 mb-1">Max Offset (pixels): {settings.maxPositionOffset}</label>
            <input
              type="range"
              min="0"
              max="50"
              value={settings.maxPositionOffset}
              onChange={(e) => updateSettings({...settings, maxPositionOffset: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Delay Randomization */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-medium text-gray-700">Delay Randomization</label>
          <input
            type="checkbox"
            checked={settings.enableDelayRandomization}
            onChange={(e) => updateSettings({...settings, enableDelayRandomization: e.target.checked})}
            className="h-5 w-5 text-blue-600 rounded"
          />
        </div>

        {settings.enableDelayRandomization && (
          <div className="pl-4 border-l-2 border-gray-200 space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Min Multiplier: {settings.minDelayMultiplier.toFixed(2)}x</label>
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
              <label className="block text-sm text-gray-600 mb-1">Max Multiplier: {settings.maxDelayMultiplier.toFixed(2)}x</label>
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
        )}
      </div>

      {/* Curve Randomization */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-medium text-gray-700">Human-like Movement</label>
          <input
            type="checkbox"
            checked={settings.enableCurveRandomization}
            onChange={(e) => updateSettings({...settings, enableCurveRandomization: e.target.checked})}
            className="h-5 w-5 text-blue-600 rounded"
          />
        </div>
        <p className="text-xs text-gray-500">Adds realistic curves to mouse movements during playback.</p>
      </div>
    </div>
  );
};
