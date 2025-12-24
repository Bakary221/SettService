import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Client, Admin } from '@/types';

interface AuthState {
  // Client auth
  client: Client | null;
  token: string | null;
  isAuthenticated: boolean;
  
  // Admin auth
  admin: Admin | null;
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  
  // Actions
  setClient: (client: Client, token: string) => void;
  setAdmin: (admin: Admin, token: string) => void;
  logout: () => void;
  logoutAdmin: () => void;
  updateClient: (client: Partial<Client>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      client: null,
      token: null,
      isAuthenticated: false,
      admin: null,
      adminToken: null,
      isAdminAuthenticated: false,
      
      setClient: (client, token) => set({
        client,
        token,
        isAuthenticated: true,
      }),
      
      setAdmin: (admin, token) => set({
        admin,
        adminToken: token,
        isAdminAuthenticated: true,
      }),
      
      logout: () => set({
        client: null,
        token: null,
        isAuthenticated: false,
      }),
      
      logoutAdmin: () => set({
        admin: null,
        adminToken: null,
        isAdminAuthenticated: false,
      }),
      
      updateClient: (updates) => {
        const current = get().client;
        if (current) {
          set({ client: { ...current, ...updates } });
        }
      },
    }),
    {
      name: 'sett-auth-storage',
    }
  )
);
