import { getDB } from './index';
import type { PDFRecord, PDFMeta } from '@/types';

/** Get all PDFs - metadata only (no blob) for performance */
export async function getAllPDFs(): Promise<PDFMeta[]> {
  const db = await getDB();
  const all = await db.getAll('pdfs') as PDFRecord[];
  return all.map(({ fileBlob, ...meta }) => meta).sort(
    (a, b) => new Date(b.lastOpened).getTime() - new Date(a.lastOpened).getTime()
  );
}

/** Get single PDF with blob */
export async function getPDF(id: string): Promise<PDFRecord | undefined> {
  const db = await getDB();
  return db.get('pdfs', id) as Promise<PDFRecord | undefined>;
}

/** Add a new PDF */
export async function addPDF(pdf: PDFRecord): Promise<void> {
  const db = await getDB();
  await db.put('pdfs', pdf);
}

/** Update reading progress */
export async function updatePDFProgress(id: string, lastPageRead: number): Promise<void> {
  const db = await getDB();
  const existing = await db.get('pdfs', id) as PDFRecord | undefined;
  if (!existing) return;
  await db.put('pdfs', {
    ...existing,
    lastPageRead,
    lastOpened: new Date().toISOString(),
  });
}

/** Delete a PDF (notes cascaded separately) */
export async function deletePDF(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('pdfs', id);
}

/** Update lastOpened timestamp */
export async function touchPDF(id: string): Promise<void> {
  const db = await getDB();
  const existing = await db.get('pdfs', id) as PDFRecord | undefined;
  if (!existing) return;
  await db.put('pdfs', {
    ...existing,
    lastOpened: new Date().toISOString(),
  });
}

/** Rename a PDF */
export async function renamePDF(id: string, newName: string): Promise<void> {
  const db = await getDB();
  const existing = await db.get('pdfs', id) as PDFRecord | undefined;
  if (!existing) return;
  
  // Ensure we keep .pdf extension if it had one, or append if missing
  const hasExt = newName.toLowerCase().endsWith('.pdf');
  const finalName = hasExt ? newName : `${newName}.pdf`;
  
  await db.put('pdfs', {
    ...existing,
    name: finalName,
  });
}
