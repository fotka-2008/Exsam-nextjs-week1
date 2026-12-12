'use client';

import { create } from 'zustand';

interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface UiState {
  mobileMenuOpen: boolean;
  searchModalOpen: boolean;
  trailerModal: { open: boolean; title: string; url: string };
  toasts: ToastItem[];
  setMobileMenuOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  openTrailer: (title: string, url: string) => void;
  closeTrailer: () => void;
  pushToast: (type: ToastItem['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  mobileMenuOpen: false,
  searchModalOpen: false,
  trailerModal: { open: false, title: '', url: '' },
  toasts: [],
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setSearchModalOpen: (open) => set({ searchModalOpen: open }),
  openTrailer: (title, url) => set({ trailerModal: { open: true, title, url } }),
  closeTrailer: () => set({ trailerModal: { open: false, title: '', url: '' } }),
  pushToast: (type, message) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type, message }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
}));
