
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ArrowRight, UserPlus, Loader2 } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, register, socialLogin, showToast } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
        showToast("Please enter a username", "error");
        return;
    }
    if (isRegistering) {
      register(username);
    } else {
      login(username);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setIsLoading(true);
    await socialLogin(provider);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] relative overflow-hidden font-sans">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-sm p-8 relative z-10">
        
        {/* Header / Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 mb-6">
            <span className="text-2xl font-bold text-white">P</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">PPPR</h1>
          <p className="text-slate-400 text-sm">Next Gen AI Workspace</p>
        </div>

        {/* Social Login Buttons */}
        <div className="space-y-3 mb-8">
          <button 
            onClick={() => handleSocialLogin('google')}
            disabled={isLoading}
            className="w-full h-12 bg-white text-slate-900 rounded-xl font-medium flex items-center justify-center gap-3 transition-transform active:scale-95 hover:bg-slate-50 disabled:opacity-70 disabled:active:scale-100"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20}/> : (
              <>
                 <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span>Sign in with Google</span>
              </>
            )}
          </button>

          <button 
            onClick={() => handleSocialLogin('apple')}
            disabled={isLoading}
            className="w-full h-12 bg-black text-white rounded-xl font-medium flex items-center justify-center gap-3 transition-transform active:scale-95 hover:bg-slate-900 border border-slate-800 disabled:opacity-70 disabled:active:scale-100"
          >
             {isLoading ? <Loader2 className="animate-spin" size={20}/> : (
               <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24.02-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.02 3.65-.95.53.03 2.03.22 3 1.44-.07.03-1.8 1.07-1.8 3.52 0 2.83 2.5 3.8 2.53 3.82-.03.11-.4 1.36-1.46 2.9zm-3.6-13.9c.77-.96 1.28-2.29 1.14-3.62-1.1.04-2.42.75-3.21 1.69-.72.84-1.34 2.21-1.16 3.49 1.25.1 2.52-.61 3.23-1.56z"/>
                </svg>
                <span>Sign in with Apple</span>
               </>
             )}
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-700"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0f172a] px-3 text-slate-500">Or continue with</span>
          </div>
        </div>

        {/* Traditional Auth */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-600 text-center"
            placeholder="Username"
          />
          
          <button
            type="submit"
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl transition-all border border-slate-700 flex items-center justify-center gap-2"
          >
            {isRegistering ? (
              <><span>Register</span> <UserPlus size={16} /></>
            ) : (
              <><span>Enter</span> <ArrowRight size={16} /></>
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
           <button 
             onClick={() => setIsRegistering(!isRegistering)}
             className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
           >
             {isRegistering ? "Back to Login" : "Create a local account"}
           </button>
        </div>
      </div>
      
      <div className="absolute bottom-6 text-slate-600 text-xs">
        &copy; 2025 PPPR Inc.
      </div>
    </div>
  );
};
