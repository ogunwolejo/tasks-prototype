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
  hydrate: () => void;
  logout: () => Promise<void>;
  forceLogout: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  error: null,
  isAuthenticated: false,

  setUser: (user) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(user));
    }
    set({ user, error: null, isAuthenticated: true, isLoading: false });
  },

  clearUser: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
    }
    set({ user: null, error: null, isLoading: false, isAuthenticated: false });
  },

  hydrate: () => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          const user = JSON.parse(stored) as User;
          set({ user, isAuthenticated: true, isLoading: false });
        } catch {
          localStorage.removeItem("user");
          set({ isLoading: false });
        }
      } else {
        set({ isLoading: false }); 
      }
    }
  },

  fetchUser: async (force = false) => {
    const current = get().user;
    if (!force && current) return;

    set({ isLoading: true, error: null });

    try {
      const userData = await authApi.getProfile();
      set({ user: userData, isLoading: false, isAuthenticated: true });
      if (typeof window !== "undefined") {
        localStorage.setItem("user", JSON.stringify(userData));
      }
    } catch (error: any) {
      if (error?.name === "AbortError") return;
      set({
        user: null,
        isAuthenticated: false,
        error: error?.response?.data?.message || "Error fetching user profile",
        isLoading: false,
      });
      if (typeof window !== "undefined") {
        localStorage.removeItem("user");
      }
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
      set({
        user: null,
        error: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  },

  forceLogout: async () => {
    await authApi.forceLogout();
    set({
      user: null,
      error: null,
      isLoading: false,
      isAuthenticated: false,
    });
  },
}));

if (typeof window !== "undefined") {
  useUserStore.getState().hydrate();
}