import { useState } from 'react';
import type { ClickerSettings } from '../types';
import { invoke } from '@tauri-apps/api/core';

export const AutoClicker: React.FC = () => {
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
      console.log('Starting clicker with settings:', settings);
    } catch (e) {
      console.error(e);
      setIsRunning(false);
    }
  };

  const stopClicker = async () => {
    try {
      await invoke('stop_clicker');
      console.log('Stopping clicker');
      setIsRunning(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow space-y-4">
      <h2 className="text-xl font-bold">Auto Clicker</h2>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Interval (ms)</label>
        <input
          type="number"
          value={settings.interval}
          onChange={(e) => setSettings({...settings, interval: parseInt(e.target.value)})}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2 border"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Mouse Button</label>
        <select
          value={settings.button}
          onChange={(e) => setSettings({...settings, button: e.target.value as any})}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2 border"
        >
          <option value="Left">Left</option>
          <option value="Right">Right</option>
          <option value="Middle">Middle</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Repeat Type</label>
        <div className="flex space-x-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              className="form-radio"
              name="repeatType"
              value="Infinite"
              checked={settings.repeatType === 'Infinite'}
              onChange={() => setSettings({...settings, repeatType: 'Infinite'})}
            />
            <span className="ml-2">Infinite</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              className="form-radio"
              name="repeatType"
              value="Count"
              checked={settings.repeatType === 'Count'}
              onChange={() => setSettings({...settings, repeatType: 'Count'})}
            />
            <span className="ml-2">Count</span>
          </label>
        </div>
      </div>

      {settings.repeatType === 'Count' && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Repeat Count</label>
          <input
            type="number"
            value={settings.repeatCount}
            onChange={(e) => setSettings({...settings, repeatCount: parseInt(e.target.value)})}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2 border"
          />
        </div>
      )}

      <div className="pt-4 flex space-x-2">
        {!isRunning ? (
          <button
            onClick={startClicker}
            className="flex-1 bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-700"
          >
            Start
          </button>
        ) : (
          <button
            onClick={stopClicker}
            className="flex-1 bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-700"
          >
            Stop
          </button>
        )}
      </div>
    </div>
  );
};
