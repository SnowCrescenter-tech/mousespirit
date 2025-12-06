import { useState } from 'react';
import { AutoClicker } from './components/AutoClicker';
import { MacroRecorder } from './components/MacroRecorder';
import { SettingsPanel } from './components/SettingsPanel';
import { I18nProvider, useI18n } from './context/I18nContext';
import { ThemeProvider } from './context/ThemeContext';
import { MousePointer2, Disc, Settings } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'clicker' | 'recorder' | 'settings'>('clicker');
  const { t } = useI18n();

  const tabs = [
    { id: 'clicker', label: t.tabs.clicker, icon: MousePointer2 },
    { id: 'recorder', label: t.tabs.recorder, icon: Disc },
    { id: 'settings', label: t.tabs.settings, icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-950 transition-colors">
      <div className="w-full max-w-lg bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl rounded-[2rem] shadow-2xl ring-1 ring-white/50 dark:ring-gray-700/50 overflow-hidden transition-all duration-300">

        {/* Header / Tab Switcher */}
        <div className="p-2 sm:p-4 bg-white/40 dark:bg-gray-800/40 border-b border-white/50 dark:border-gray-700/50 backdrop-blur-sm">
          <div className="flex bg-gray-100/80 dark:bg-gray-800/80 p-1.5 rounded-2xl shadow-inner">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ease-out ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-md shadow-gray-200/50 dark:shadow-none translate-y-0'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'stroke-2' : 'stroke-2 opacity-70'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <main className="p-6 min-h-[500px] relative">
          <div className={`absolute inset-0 p-6 transition-all duration-300 ease-in-out transform ${
            activeTab === 'clicker' ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full pointer-events-none'
          }`}>
            <AutoClicker />
          </div>
          <div className={`absolute inset-0 p-6 transition-all duration-300 ease-in-out transform ${
            activeTab === 'recorder' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full pointer-events-none'
          }`}>
             {/* Only render recorder when active to keep event log state fresh if needed, or use 'hidden' class strategy for better performance if state is heavy */}
             <div className={activeTab === 'recorder' ? 'block h-full' : 'hidden h-full'}>
               <MacroRecorder />
             </div>
          </div>
          <div className={`absolute inset-0 p-6 transition-all duration-300 ease-in-out transform ${
            activeTab === 'settings' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full pointer-events-none'
          }`}>
            <div className={activeTab === 'settings' ? 'block h-full overflow-y-auto custom-scrollbar' : 'hidden h-full'}>
              <SettingsPanel />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AppContent />
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
