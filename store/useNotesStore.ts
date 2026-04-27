'use client';

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { getNotesByPDF, addNote as dbAddNote, updateNote as dbUpdateNote, deleteNote as dbDeleteNote } from '@/lib/db/notes';
import type { Note } from '@/types';

interface NotesStore {
  notes: Note[];
  activePDFId: string | null;
  filterByCurrentPage: boolean;
  currentPageFilter: number;

  loadNotes: (pdfId: string) => Promise<void>;
  addNote: (pdfId: string, pageNumber: number, content: string) => Promise<void>;
  updateNote: (id: string, content: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  setFilterByCurrentPage: (val: boolean) => void;
  setCurrentPageFilter: (page: number) => void;
  getFilteredNotes: () => Note[];
  reset: () => void;
}

export const useNotesStore = create<NotesStore>((set, get) => ({
  notes: [],
  activePDFId: null,
  filterByCurrentPage: false,
  currentPageFilter: 1,

  loadNotes: async (pdfId: string) => {
    const notes = await getNotesByPDF(pdfId);
    set({ notes, activePDFId: pdfId });
  },

  addNote: async (pdfId, pageNumber, content) => {
    if (!content.trim()) return;
    const now = new Date().toISOString();
    const note: Note = {
      id: uuidv4(),
      pdfId,
      pageNumber,
      content: content.trim(),
      createdAt: now,
      updatedAt: now,
    };
    await dbAddNote(note);
    await get().loadNotes(pdfId);
  },

  updateNote: async (id, content) => {
    await dbUpdateNote(id, content);
    const { activePDFId } = get();
    if (activePDFId) await get().loadNotes(activePDFId);
  },

  deleteNote: async (id) => {
    await dbDeleteNote(id);
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
  },

  setFilterByCurrentPage: (val) => set({ filterByCurrentPage: val }),
  setCurrentPageFilter: (page) => set({ currentPageFilter: page }),

  getFilteredNotes: () => {
    const { notes, filterByCurrentPage, currentPageFilter } = get();
    if (filterByCurrentPage) return notes.filter((n) => n.pageNumber === currentPageFilter);
    return notes;
  },

  reset: () => set({ notes: [], activePDFId: null, filterByCurrentPage: false }),
}));
