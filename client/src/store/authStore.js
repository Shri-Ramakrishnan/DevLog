import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  loginRequest,
  logoutRequest,
  meRequest,
  refreshRequest,
  signupRequest,
} from "../api/authApi";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isBootstrapping: true,
      isLoading: false,
      setSession: ({ user, accessToken }) => set({ user, accessToken }),
      clearSession: () => set({ user: null, accessToken: null }),
      finishBootstrap: () => set({ isBootstrapping: false }),
      hydrateCurrentUser: async () => {
        try {
          let token = get().accessToken;

          if (!token) {
            const refreshData = await refreshRequest();
            if (!refreshData?.accessToken) {
              set({ user: null, accessToken: null, isBootstrapping: false });
              return null;
            }
            token = refreshData.accessToken;
            set({ user: refreshData.user, accessToken: refreshData.accessToken });
          }

          const { user } = await meRequest();
          set({ user, isBootstrapping: false });
          return user;
        } catch (error) {
          set({ user: null, accessToken: null, isBootstrapping: false });
          return null;
        }
      },
      signup: async (payload) => {
        set({ isLoading: true });
        try {
          const data = await signupRequest(payload);
          set({ user: data.user, accessToken: data.accessToken });
          return data;
        } finally {
          set({ isLoading: false });
        }
      },
      login: async (payload) => {
        set({ isLoading: true });
        try {
          const data = await loginRequest(payload);
          set({ user: data.user, accessToken: data.accessToken });
          return data;
        } finally {
          set({ isLoading: false });
        }
      },
      logout: async () => {
        try {
          await logoutRequest();
        } finally {
          set({ user: null, accessToken: null });
        }
      },
    }),
    {
      name: "devlog-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
);
