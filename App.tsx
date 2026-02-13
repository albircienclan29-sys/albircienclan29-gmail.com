import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Terminal from './components/Terminal';
import VoiceAssistant from './components/VoiceAssistant';
import VisualCortex from './components/VisualCortex';
import CodebaseViewer from './components/CodebaseViewer';
import { AppView } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard />;
      case AppView.TERMINAL:
        return <Terminal />;
      case AppView.VOICE_LINK:
        return <VoiceAssistant />;
      case AppView.VISUAL_CORTEX:
        return <VisualCortex />;
      case AppView.CODEBASE:
        return <CodebaseViewer />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-jarvis-dark text-white overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-jarvis-cyan/5 via-transparent to-transparent opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent opacity-30"></div>
      </div>

      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="flex-1 relative z-10 flex flex-col min-w-0">
        <header className="h-16 border-b border-jarvis-border flex items-center justify-between px-6 bg-jarvis-panel/50 backdrop-blur-sm">
           <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-jarvis-cyan rounded-full animate-pulse"></div>
              <h2 className="font-mono text-sm tracking-widest text-gray-300">
                PROTOCOL: {currentView}
              </h2>
           </div>
           <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-xs font-mono text-gray-500">SERVER TIME</div>
                <div className="text-sm font-mono text-jarvis-cyan">
                   {new Date().toLocaleTimeString('en-US', { hour12: false })}
                </div>
              </div>
           </div>
        </header>
        <div className="flex-1 overflow-hidden">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
