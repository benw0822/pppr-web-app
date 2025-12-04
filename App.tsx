import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginView } from './components/LoginView';
import { ChatView } from './components/ChatView';
import { LiveView } from './components/LiveView';
import { ImageGenView } from './components/ImageGenView';
import { AppView, LEVEL_NAMES, LEVEL_COLORS } from './types';
import { MessageSquare, Mic, Image as ImageIcon, LogOut, ChevronUp, Crown } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user, logout, upgradeLevel } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>(AppView.CHAT);

  if (!user) {
    return <LoginView />;
  }

  // Calculate progress bar width based on level (10% per level)
  const progressWidth = `${user.level * 10}%`;
  
  // Get color for current level
  const levelColor = LEVEL_COLORS[user.level] || 'bg-slate-500';

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-indigo-500/30">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 transition-all">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            PPPR
          </h1>
          <p className="text-xs text-slate-500 mt-1">AI Workspace</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2">
          <button
            onClick={() => setCurrentView(AppView.CHAT)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentView === AppView.CHAT
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <MessageSquare size={20} />
            <span className="font-medium">Vision Chat</span>
          </button>

          <button
            onClick={() => setCurrentView(AppView.LIVE)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentView === AppView.LIVE
                ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Mic size={20} />
            <span className="font-medium">Live Voice</span>
          </button>

          <button
            onClick={() => setCurrentView(AppView.IMAGE)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentView === AppView.IMAGE
                ? 'bg-purple-600/10 text-purple-400 border border-purple-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <ImageIcon size={20} />
            <span className="font-medium">Creative Studio</span>
          </button>
        </nav>

        {/* User Profile & Level Section */}
        <div className="p-4 bg-slate-950/50 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <img src={user.avatar} alt="User" className="w-10 h-10 rounded-full border border-slate-700 bg-slate-800" />
            <div className="flex-1 overflow-hidden">
              <div className="font-bold text-sm truncate">{user.username}</div>
              <div className={`text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded w-fit mt-0.5 ${levelColor} text-white`}>
                 LV.{user.level} {LEVEL_NAMES[user.level]}
              </div>
            </div>
          </div>

          {/* Level Progress Simulation */}
          <div className="mb-4">
             <div className="flex justify-between text-xs text-slate-500 mb-1">
               <span>Exp</span>
               <span>{(user.level * 1000).toLocaleString()} / 10,000</span>
             </div>
             <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
               <div 
                 className={`h-full ${levelColor} transition-all duration-500`} 
                 style={{ width: progressWidth }}
               />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
             <button 
                onClick={upgradeLevel}
                className="flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-400 transition-colors border border-slate-700"
                title="Simulate Subscription/Upgrade"
             >
                <ChevronUp size={14} /> Upgrade
             </button>
             <button 
                onClick={logout}
                className="flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-800 hover:bg-red-900/20 text-xs font-medium text-red-400 hover:text-red-300 transition-colors border border-slate-700"
             >
                <LogOut size={14} /> Logout
             </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
        <main className="h-full w-full p-4 lg:p-6">
          {currentView === AppView.CHAT && <ChatView />}
          {currentView === AppView.LIVE && <LiveView />}
          {currentView === AppView.IMAGE && <ImageGenView />}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;