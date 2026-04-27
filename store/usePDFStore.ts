'use client';

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { getAllPDFs, addPDF, deletePDF as dbDeletePDF, touchPDF, renamePDF as dbRenamePDF } from '@/lib/db/pdfs';
import { deleteNotesByPDF } from '@/lib/db/notes';
import type { PDFMeta } from '@/types';

interface PDFStore {
  pdfs: PDFMeta[];
  isLoading: boolean;
  searchQuery: string;

  loadPDFs: () => Promise<void>;
  uploadPDF: (file: File) => Promise<string | null>;
  removePDF: (id: string) => Promise<void>;
  setSearchQuery: (q: string) => void;
  filteredPDFs: () => PDFMeta[];
  openPDF: (id: string) => Promise<void>;
  renamePDF: (id: string, newName: string) => Promise<void>;
}

export const usePDFStore = create<PDFStore>((set, get) => ({
  pdfs: [],
  isLoading: false,
  searchQuery: '',

  loadPDFs: async () => {
    set({ isLoading: true });
    try {
      const pdfs = await getAllPDFs();
      set({ pdfs });
    } finally {
      set({ isLoading: false });
    }
  },

  uploadPDF: async (file: File) => {
    try {
      // We get total pages later after rendering; default to 0 for now
      const id = uuidv4();
      const now = new Date().toISOString();
      const record = {
        id,
        name: file.name,
        fileBlob: file,
        totalPages: 0,
        lastPageRead: 1,
        lastOpened: now,
        createdAt: now,
      };
      await addPDF(record);
      await get().loadPDFs();
      return id;
    } catch (e) {
      console.error('Failed to upload PDF', e);
      return null;
    }
  },

  removePDF: async (id: string) => {
    await dbDeletePDF(id);
    await deleteNotesByPDF(id);
    await get().loadPDFs();
  },

  openPDF: async (id: string) => {
    await touchPDF(id);
    await get().loadPDFs();
  },

  renamePDF: async (id: string, newName: string) => {
    await dbRenamePDF(id, newName);
    await get().loadPDFs();
  },

  setSearchQuery: (q: string) => set({ searchQuery: q }),

  filteredPDFs: () => {
    const { pdfs, searchQuery } = get();
    if (!searchQuery.trim()) return pdfs;
    const q = searchQuery.toLowerCase();
    return pdfs.filter((p) => p.name.toLowerCase().includes(q));
  },
}));
