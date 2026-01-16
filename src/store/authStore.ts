import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  userId: string;
  userName: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (userName: string) => void;
  logout: () => void;
}

const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: (userName: string) => {
        const userId = generateUserId();
        set({
          user: { userId, userName },
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);