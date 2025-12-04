import React, { useEffect, useRef, useState } from 'react';
import { LiveSession } from '../services/geminiService';
import { Mic, MicOff, Radio, Activity } from 'lucide-react';
import { ConnectionState } from '../types';

export const LiveView: React.FC = () => {
  const [status, setStatus] = useState<string>(ConnectionState.DISCONNECTED);
  const sessionRef = useRef<LiveSession | null>(null);

  useEffect(() => {
    sessionRef.current = new LiveSession((s) => setStatus(s));
    return () => {
      sessionRef.current?.disconnect();
    };
  }, []);

  const toggleConnection = async () => {
    if (status === ConnectionState.CONNECTED || status === ConnectionState.CONNECTING) {
      await sessionRef.current?.disconnect();
    } else {
      await sessionRef.current?.connect();
    }
  };

  const isConnected = status === ConnectionState.CONNECTED;

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 relative overflow-hidden rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950/30">
      
      {/* Background Pulse Effect */}
      {isConnected && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute w-48 h-48 bg-purple-500/20 rounded-full blur-2xl animate-pulse-slow delay-75"></div>
        </div>
      )}

      <div className="z-10 text-center space-y-8 max-w-md">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">Gemini Live</h2>
          <p className="text-slate-400">Real-time, low-latency voice conversation.</p>
        </div>

        {/* Visualizer Placeholder */}
        <div className="h-32 flex items-center justify-center gap-1">
            {isConnected ? (
               <>
                 {[...Array(5)].map((_, i) => (
                   <div key={i} className="w-3 bg-indigo-400 rounded-full animate-wave" style={{ height: '40px', animationDelay: `${i * 0.1}s` }}></div>
                 ))}
               </>
            ) : (
                <div className="text-slate-600 flex items-center gap-2">
                    <Activity size={24} />
                    <span>Ready to connect</span>
                </div>
            )}
        </div>

        {/* Status Badge */}
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border ${
          isConnected 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
            : status === ConnectionState.CONNECTING
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-slate-700/50 border-slate-600 text-slate-400'
        }`}>
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-slate-400'} ${isConnected ? 'animate-pulse' : ''}`} />
          {status}
        </div>

        {/* Control Button */}
        <button
          onClick={toggleConnection}
          className={`group relative w-20 h-20 flex items-center justify-center rounded-full transition-all duration-300 shadow-xl ${
            isConnected
              ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30'
              : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
          }`}
        >
          {isConnected ? <MicOff size={32} className="text-white" /> : <Mic size={32} className="text-white" />}
          
          <span className="absolute -bottom-8 text-sm font-medium text-slate-400 group-hover:text-white transition-colors">
            {isConnected ? 'End Call' : 'Start'}
          </span>
        </button>
      </div>
      
      <div className="absolute bottom-6 flex items-center gap-2 text-xs text-slate-500">
         <Radio size={14} />
         <span>Using gemini-2.5-flash-native-audio-preview</span>
      </div>
    </div>
  );
};
