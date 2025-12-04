
export enum AppView {
  CHAT = 'CHAT',
  LIVE = 'LIVE',
  IMAGE = 'IMAGE',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // base64
  isError?: boolean;
}

export interface ImageGenerationResult {
  url: string;
  prompt: string;
}

export enum ConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
}

// --- Membership System Types ---

export interface User {
  username: string;
  level: number; // 1 to 10
  avatar?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (username: string) => void;
  register: (username: string) => void;
  logout: () => void;
  upgradeLevel: () => void;
  // Added for production auth
  socialLogin: (provider: 'google' | 'apple') => Promise<void>;
  loading: boolean;
  // Notification system
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const LEVEL_NAMES: Record<number, string> = {
  1: 'Novice',
  2: 'Explorer',
  3: 'Member',
  4: 'Enthusiast',
  5: 'Pro',
  6: 'Elite',
  7: 'Master',
  8: 'Grandmaster',
  9: 'Legend',
  10: 'Godlike',
};

export const LEVEL_COLORS: Record<number, string> = {
  1: 'bg-slate-500',
  2: 'bg-zinc-500',
  3: 'bg-stone-500',
  4: 'bg-green-600',
  5: 'bg-emerald-500',
  6: 'bg-cyan-600',
  7: 'bg-blue-600',
  8: 'bg-violet-600',
  9: 'bg-purple-600',
  10: 'bg-amber-400', // Gold
};
