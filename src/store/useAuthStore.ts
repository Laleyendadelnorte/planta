import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface User {
  id: number;
  email: string;
  name: string | null;
}

interface AuthStore {
  authToken: string | null;
  user: User | null;
  
  // Actions
  setAuth: (authToken: string, user: User) => void;
  clearAuth: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      authToken: null,
      user: null,
      
      setAuth: (authToken, user) => set({ authToken, user }),
      
      clearAuth: () => set({ authToken: null, user: null }),
      
      isAuthenticated: () => {
        const token = get().authToken;
        return token !== null && token.length > 0;
      },
    }),
    {
      name: "cloud-auth",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
