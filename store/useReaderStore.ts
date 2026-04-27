'use client';

import { create } from 'zustand';
import { updatePDFProgress } from '@/lib/db/pdfs';

interface ReaderStore {
  currentPage: number;
  totalPages: number;
  zoom: number;
  activePDFId: string | null;
  isSidebarOpen: boolean;
  isNotesSidebarOpen: boolean;

  setActivePDF: (id: string, startPage: number) => void;
  setPage: (page: number) => void;
  setTotalPages: (n: number) => void;
  setZoom: (z: number) => void;
  saveProgress: () => Promise<void>;
  toggleSidebar: () => void;
  toggleNotesSidebar: () => void;
  reset: () => void;
}

export const useReaderStore = create<ReaderStore>((set, get) => ({
  currentPage: 1,
  totalPages: 0,
  zoom: 1.0,
  activePDFId: null,
  isSidebarOpen: true,
  isNotesSidebarOpen: true,

  setActivePDF: (id, startPage) =>
    set({ activePDFId: id, currentPage: startPage }),

  setPage: (page) => {
    const { totalPages } = get();
    const clamped = Math.max(1, Math.min(page, totalPages || 1));
    set({ currentPage: clamped });
  },

  setTotalPages: (n) => set({ totalPages: n }),

  setZoom: (z) => set({ zoom: Math.max(0.5, Math.min(z, 3.0)) }),

  saveProgress: async () => {
    const { activePDFId, currentPage } = get();
    if (activePDFId) {
      await updatePDFProgress(activePDFId, currentPage);
    }
  },

  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  toggleNotesSidebar: () => set((s) => ({ isNotesSidebarOpen: !s.isNotesSidebarOpen })),

  reset: () => set({ currentPage: 1, totalPages: 0, activePDFId: null }),
}));
