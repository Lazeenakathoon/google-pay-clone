import React from 'react';
import { Home, History, QrCode, User } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'home' as ActiveTab, label: 'Home', icon: Home },
    { id: 'history' as ActiveTab, label: 'History', icon: History },
    { id: 'qr' as ActiveTab, label: 'Pay QR', icon: QrCode },
    { id: 'profile' as ActiveTab, label: 'Profile', icon: User },
  ];

  return (
    <div 
      id="bottom-nav-container" 
      className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/85 backdrop-blur-2xl border-t border-white/10 shadow-[0_-8px_32px_rgba(0,0,0,0.5)] px-6 py-2.5 pb-4 md:pb-3 max-w-md mx-auto rounded-t-[24px]"
    >
      <div id="bottom-nav-grid" className="flex justify-between items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-300 relative group`}
            >
              <div 
                className={`p-1.5 rounded-full mb-0.5 transition-all duration-300 ${
                  isActive 
                    ? 'bg-blue-500/20 text-blue-400 scale-105 shadow-[0_0_12px_rgba(59,130,246,0.3)]' 
                    : 'text-slate-400 group-hover:text-slate-100 group-hover:bg-white/5'
                }`}
              >
                <Icon size={21} className="stroke-[2.2]" />
              </div>
              <span 
                className={`text-[10px] font-medium tracking-wide transition-colors duration-300 ${
                  isActive ? 'text-blue-400 font-semibold' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                {tab.label}
              </span>

              {/* Active bar indicator */}
              {isActive && (
                <div 
                  id={`nav-active-dot-${tab.id}`}
                  className="absolute bottom-0 w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.8)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
