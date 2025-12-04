
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AuthContextType, Toast } from '../types';
import { auth, db } from '../firebaseConfig';
import firebase from 'firebase/compat/app';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Toast Helper
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  // Monitor Auth State
  useEffect(() => {
    // Namespaced API: auth.onAuthStateChanged(callback)
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        // User is signed in, fetch their profile from Firestore
        await fetchUserProfile(currentUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchUserProfile = async (firebaseUser: firebase.User) => {
    try {
      // Namespaced API: db.collection(name).doc(id)
      const userRef = db.collection("users").doc(firebaseUser.uid);
      const userSnap = await userRef.get();

      if (userSnap.exists) {
        // Existing user: Load data
        const data = userSnap.data();
        setUser({
          username: data?.username || firebaseUser.displayName || 'User',
          level: data?.level || 1,
          avatar: data?.avatar || firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`
        });
      } else {
        // New user: Create document with default Level 1
        const newUser: User = {
          username: firebaseUser.displayName || 'User',
          level: 1,
          avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`
        };
        // Namespaced API: docRef.set(data)
        await userRef.set({
          ...newUser,
          email: firebaseUser.email,
          createdAt: new Date().toISOString()
        });
        setUser(newUser);
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      // Fallback if DB fails (e.g. permission issues)
      setUser({
        username: firebaseUser.displayName || 'User',
        level: 1,
        avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`
      });
    }
  };

  const login = async (username: string) => {
    // Local fallback/demo login for non-production testing
    setUser({
      username: username,
      level: 1,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
    });
    showToast(`Welcome back, ${username}!`, 'success');
  };

  const register = async (username: string) => {
    login(username);
  };

  // Real Social Login
  const socialLogin = async (providerName: 'google' | 'apple') => {
    try {
      let provider;
      if (providerName === 'google') {
        provider = new firebase.auth.GoogleAuthProvider();
      } else {
        provider = new firebase.auth.OAuthProvider('apple.com');
        provider.addScope('email');
        provider.addScope('name');
      }

      // Namespaced API: auth.signInWithPopup(provider)
      await auth.signInWithPopup(provider);
      // onAuthStateChanged will handle the rest
      showToast('Login successful!', 'success');
    } catch (error: any) {
      console.error("Login failed:", error);
      
      // Handle "Operation not supported in this environment"
      if (error.code === 'auth/operation-not-supported-in-this-environment' || 
          error.message?.includes('protocol') ||
          error.message?.includes('environment')) {
        
        showToast("Switching to Demo Mode due to environment limits", 'info');
        
        // Fallback to Demo User
        setUser({
            username: "Demo User",
            level: 1,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo"
        });
        return;
      }

      if (error.code !== 'auth/popup-closed-by-user') {
        showToast(`Login failed: ${error.message}`, 'error');
      }
    }
  };

  const logout = async () => {
    try {
      // Namespaced API: auth.signOut()
      await auth.signOut();
      setUser(null);
      showToast('Logged out successfully', 'success');
    } catch (error) {
      console.error("Logout failed", error);
      setUser(null);
    }
  };

  // Real DB Update
  const upgradeLevel = async () => {
    if (!user) return;

    const newLevel = user.level >= 10 ? 1 : user.level + 1;
    
    // Optimistic UI update
    setUser({ ...user, level: newLevel });
    showToast(`Leveled Up! You are now Level ${newLevel}`, 'success');
    
    if (auth.currentUser) {
      try {
        // Real DB update via Namespaced API
        const userRef = db.collection("users").doc(auth.currentUser.uid);
        await userRef.update({
          level: newLevel
        });
      } catch (error) {
        console.error("Failed to sync level with DB:", error);
      }
    }
  };

  // Full screen loader while connecting to Firebase
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0f172a]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-white text-xl">P</div>
          </div>
          <p className="text-slate-400 text-sm animate-pulse">Initializing PPPR...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, register, socialLogin, logout, upgradeLevel, loading, showToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`
              flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium 
              transform transition-all duration-300 animate-in slide-in-from-right-10 fade-in
              ${toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'error' ? 'bg-red-500' : 'bg-slate-700'}
            `}
          >
            {toast.type === 'success' && <CheckCircle size={16} />}
            {toast.type === 'error' && <AlertCircle size={16} />}
            {toast.type === 'info' && <Info size={16} />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
