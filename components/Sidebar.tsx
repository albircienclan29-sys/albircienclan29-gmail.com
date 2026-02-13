import React from 'react';
import { Activity, Terminal, Eye, FileCode, Mic, Cpu } from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, icon: Activity, label: 'SYS_MONITOR' },
    { id: AppView.TERMINAL, icon: Terminal, label: 'TERMINAL' },
    { id: AppView.VOICE_LINK, icon: Mic, label: 'VOICE_LINK' },
    { id: AppView.VISUAL_CORTEX, icon: Eye, label: 'VISUAL_CORTEX' },
    { id: AppView.CODEBASE, icon: FileCode, label: 'SOURCE_TREE' },
  ];

  return (
    <div className="w-64 h-full bg-jarvis-panel border-r border-jarvis-border flex flex-col backdrop-blur-md bg-opacity-90">
      <div className="p-6 border-b border-jarvis-border flex items-center space-x-3">
        <Cpu className="w-8 h-8 text-jarvis-cyan animate-pulse-fast" />
        <div>
          <h1 className="text-xl font-bold tracking-widest text-white">JARVIS</h1>
          <p className="text-xs text-jarvis-accent opacity-70">SYSTEM ONLINE</p>
        </div>
      </div>
      
      <nav className="flex-1 py-6 space-y-2">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center space-x-4 px-6 py-3 transition-all duration-300 relative group
                ${isActive 
                  ? 'text-jarvis-cyan bg-jarvis-cyan/10 border-r-2 border-jarvis-cyan' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
              <span className="font-mono text-sm tracking-widest">{item.label}</span>
              {isActive && (
                <div className="absolute inset-0 bg-jarvis-cyan/5 blur-sm" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-jarvis-border">
        <div className="text-xs font-mono text-gray-500 text-center">
          V.3.4.1 BUILD 892
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
