import { getDB } from './index';
import type { Note } from '@/types';

/** Get all notes for a PDF */
export async function getNotesByPDF(pdfId: string): Promise<Note[]> {
  const db = await getDB();
  const index = db.transaction('notes').store.index('pdfId');
  const notes = await index.getAll(pdfId) as Note[];
  return notes.sort((a, b) => a.pageNumber - b.pageNumber || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

/** Get notes for a specific page */
export async function getNotesByPage(pdfId: string, pageNumber: number): Promise<Note[]> {
  const db = await getDB();
  const index = db.transaction('notes').store.index('pdfId_page');
  const notes = await index.getAll([pdfId, pageNumber]) as Note[];
  return notes.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

/** Add a note */
export async function addNote(note: Note): Promise<void> {
  const db = await getDB();
  await db.put('notes', note);
}

/** Update a note's content */
export async function updateNote(id: string, content: string): Promise<void> {
  const db = await getDB();
  const existing = await db.get('notes', id) as Note | undefined;
  if (!existing) return;
  await db.put('notes', {
    ...existing,
    content,
    updatedAt: new Date().toISOString(),
  });
}

/** Delete a note */
export async function deleteNote(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('notes', id);
}

/** Delete all notes for a PDF (cascade on PDF delete) */
export async function deleteNotesByPDF(pdfId: string): Promise<void> {
  const db = await getDB();
  const notes = await getNotesByPDF(pdfId);
  const tx = db.transaction('notes', 'readwrite');
  await Promise.all(notes.map((n) => tx.store.delete(n.id)));
  await tx.done;
}
