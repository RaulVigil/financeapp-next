"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types";
import { useEffect, useState } from "react";

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  _hasHydrated: boolean;

  setAuth: (user: AuthUser, token: string) => void;
  updateSaldo: (nuevoSaldo: number) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      _hasHydrated: false,

      setAuth: (user, token) => set({ user, token }),

      updateSaldo: (nuevoSaldo) => {
        const user = get().user;
        if (user) {
          set({ user: { ...user, saldo_actual: nuevoSaldo } });
        }
      },

      logout: () => set({ user: null, token: null }),

      isAuthenticated: () => {
        const { user, token } = get();
        return !!(user && token);
      },
    }),
    {
      name: "finance-auth",
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    }
  )
);

/**
 * Hook que espera a que Zustand termine de hidratarse desde localStorage.
 * Evita errores de hidratación SSR.
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(useAuthStore.getState()._hasHydrated);

  useEffect(() => {
    const unsub = useAuthStore.subscribe((s) => setHydrated(s._hasHydrated));
    return unsub;
  }, []);

  return hydrated;
}
