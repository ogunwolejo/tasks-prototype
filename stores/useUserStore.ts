// stores/useUserStore.ts
import { create } from "zustand";
import { User } from "@/types/auth.types";
import { authApi } from "@/services/auth.service";

interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  clearUser: () => void;
  fetchUser: (force?: boolean) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,

  setUser: (user) => set({ user, error: null, isAuthenticated: true }),

  clearUser: () =>
    set({ user: null, error: null, isLoading: false, isAuthenticated: false }),

  fetchUser: async (force = false) => {
    if (!force && get().user) return;

    set({ isLoading: true, error: null });

    try {
      const userData = await authApi.getProfile();
      set({ user: userData, isLoading: false, isAuthenticated: true });
    } catch (error: any) {
      if (error?.name === "AbortError") return;

      set({
        user: null,
        isAuthenticated: false,
        error: error?.response?.data?.message || "Error fetching user profile",
        isLoading: false,
      });
    }
  },
}));
