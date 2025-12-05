import { useState } from 'react';
import { AutoClicker } from './components/AutoClicker';
import { MacroRecorder } from './components/MacroRecorder';
import { SettingsPanel } from './components/SettingsPanel';
import { I18nProvider, useI18n } from './context/I18nContext';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'clicker' | 'recorder' | 'settings'>('clicker');
  const { t } = useI18n();

  const tabs = [
    { id: 'clicker', label: t.tabs.clicker },
    { id: 'recorder', label: t.tabs.recorder },
    { id: 'settings', label: t.tabs.settings },
  ] as const;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden transition-all duration-300">

        {/* Header / Tab Switcher */}
        <div className="p-4 bg-white/40 border-b border-white/50">
          <div className="flex bg-gray-100/50 p-1.5 rounded-xl">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-indigo-600 shadow-sm scale-[1.02]'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <main className="p-6 min-h-[400px]">
          <div className={`transition-opacity duration-200 ${activeTab === 'clicker' ? 'block' : 'hidden'}`}>
            <AutoClicker />
          </div>
          <div className={`transition-opacity duration-200 ${activeTab === 'recorder' ? 'block' : 'hidden'}`}>
            <MacroRecorder />
          </div>
          <div className={`transition-opacity duration-200 ${activeTab === 'settings' ? 'block' : 'hidden'}`}>
            <SettingsPanel />
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}

export default App;
