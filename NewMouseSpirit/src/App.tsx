import { useState } from 'react';
import { AutoClicker } from './components/AutoClicker';
import { MacroRecorder } from './components/MacroRecorder';
import { SettingsPanel } from './components/SettingsPanel';

function App() {
  const [activeTab, setActiveTab] = useState<'clicker' | 'recorder' | 'settings'>('clicker');

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans text-gray-900">
      <div className="max-w-lg mx-auto space-y-4">
        <header className="flex justify-center bg-white p-1 rounded-xl shadow-sm mb-6">
          <button
            onClick={() => setActiveTab('clicker')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'clicker'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Clicker
          </button>
          <button
            onClick={() => setActiveTab('recorder')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'recorder'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Recorder
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Settings
          </button>
        </header>

        <main className="transition-all duration-300 ease-in-out">
          {activeTab === 'clicker' && <AutoClicker />}
          {activeTab === 'recorder' && <MacroRecorder />}
          {activeTab === 'settings' && <SettingsPanel />}
        </main>
      </div>
    </div>
  );
}

export default App;
