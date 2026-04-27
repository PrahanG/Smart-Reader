import { openDB, IDBPDatabase } from 'idb';
import type { PDFRecord, Note } from '@/types';

const DB_NAME = 'smart-reader-db';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase | null = null;

export async function getDB(): Promise<IDBPDatabase> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // PDFs store
      if (!db.objectStoreNames.contains('pdfs')) {
        const pdfStore = db.createObjectStore('pdfs', { keyPath: 'id' });
        pdfStore.createIndex('lastOpened', 'lastOpened');
        pdfStore.createIndex('name', 'name');
      }

      // Notes store
      if (!db.objectStoreNames.contains('notes')) {
        const notesStore = db.createObjectStore('notes', { keyPath: 'id' });
        notesStore.createIndex('pdfId', 'pdfId');
        notesStore.createIndex('pdfId_page', ['pdfId', 'pageNumber']);
      }
    },
  });

  return dbInstance;
}
