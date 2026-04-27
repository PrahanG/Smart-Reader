export interface PDFRecord {
  id: string;
  name: string;
  fileBlob: Blob;
  totalPages: number;
  lastPageRead: number;
  lastOpened: string;
  createdAt: string;
}

export interface PDFMeta {
  id: string;
  name: string;
  totalPages: number;
  lastPageRead: number;
  lastOpened: string;
  createdAt: string;
}

export interface Note {
  id: string;
  pdfId: string;
  pageNumber: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBSchema {
  pdfs: PDFRecord;
  notes: Note;
}
