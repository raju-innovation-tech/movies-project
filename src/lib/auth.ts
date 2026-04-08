import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  avatar: string;
  isGuest: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  signInAsGuest: () => void;
  signOut: () => void;
  watchHistory: number[];
  watchlist: number[];
  addToWatchHistory: (id: number) => void;
  addToWatchlist: (id: number) => void;
  removeFromWatchlist: (id: number) => void;
}

// Simple localStorage persistence
function loadState() {
  try {
    const s = localStorage.getItem('streamflix-auth');
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}

function saveState(state: Partial<AuthState>) {
  localStorage.setItem('streamflix-auth', JSON.stringify({
    user: state.user,
    watchHistory: state.watchHistory,
    watchlist: state.watchlist,
  }));
}

const saved = loadState();

export const useAuth = create<AuthState>((set, get) => ({
  user: saved?.user || null,
  isAuthenticated: !!saved?.user,
  watchHistory: saved?.watchHistory || [],
  watchlist: saved?.watchlist || [],
  signInAsGuest: () => {
    const user = { id: 'guest-1', name: 'Guest', avatar: '', isGuest: true };
    set({ user, isAuthenticated: true });
    saveState({ ...get(), user });
  },
  signOut: () => {
    set({ user: null, isAuthenticated: false, watchHistory: [], watchlist: [] });
    localStorage.removeItem('streamflix-auth');
  },
  addToWatchHistory: (id) => {
    const history = [id, ...get().watchHistory.filter(h => h !== id)].slice(0, 100);
    set({ watchHistory: history });
    saveState(get());
  },
  addToWatchlist: (id) => {
    if (!get().watchlist.includes(id)) {
      const wl = [...get().watchlist, id];
      set({ watchlist: wl });
      saveState(get());
    }
  },
  removeFromWatchlist: (id) => {
    const wl = get().watchlist.filter(w => w !== id);
    set({ watchlist: wl });
    saveState(get());
  },
}));
