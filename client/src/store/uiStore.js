import { create } from "zustand";

export const useUiStore = create((set) => ({
  toast: null,
  setToast: (toast) => set({ toast }),
  clearToast: () => set({ toast: null }),
}));
