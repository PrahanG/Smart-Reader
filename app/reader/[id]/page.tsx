'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PanelLeft, PanelRight, BookOpen } from 'lucide-react';
import { getPDF } from '@/lib/db/pdfs';
import { usePDFStore } from '@/store/usePDFStore';
import { useReaderStore } from '@/store/useReaderStore';
import { useNotesStore } from '@/store/useNotesStore';
import { PDFViewer } from '@/components/reader/PDFViewer';
import { PageControls } from '@/components/reader/PageControls';
import { ReaderSidebar } from '@/components/reader/ReaderSidebar';
import { NotesSidebar } from '@/components/notes/NotesSidebar';
import { DarkModeToggle } from '@/components/ui/DarkModeToggle';
import { ToastContainer } from '@/components/ui/Toast';
import type { PDFMeta } from '@/types';

export default function ReaderPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { pdfs, loadPDFs } = usePDFStore();
  const { setActivePDF, isSidebarOpen, isNotesSidebarOpen, toggleSidebar, toggleNotesSidebar, setPage, currentPage, reset } = useReaderStore();
  const { loadNotes, setCurrentPageFilter, reset: resetNotes } = useNotesStore();

  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [pdfMeta, setPdfMeta] = useState<PDFMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load PDF from IndexedDB
  useEffect(() => {
    let url: string | null = null;

    async function load() {
      if (!id) return;
      setIsLoading(true);
      try {
        if (pdfs.length === 0) await loadPDFs();
        const record = await getPDF(id);
        if (!record) {
          setError('PDF not found. It may have been deleted.');
          return;
        }
        url = URL.createObjectURL(record.fileBlob);
        setBlobUrl(url);
        setPdfMeta({
          id: record.id,
          name: record.name,
          totalPages: record.totalPages,
          lastPageRead: record.lastPageRead,
          lastOpened: record.lastOpened,
          createdAt: record.createdAt,
        });
        setActivePDF(record.id, record.lastPageRead);
        await loadNotes(record.id);
      } catch (e) {
        console.error(e);
        setError('Failed to load PDF.');
      } finally {
        setIsLoading(false);
      }
    }

    load();

    return () => {
      if (url) URL.revokeObjectURL(url);
      reset();
      resetNotes();
    };
  }, [id]);

  // Sync notes page filter with current page
  useEffect(() => {
    setCurrentPageFilter(currentPage);
  }, [currentPage, setCurrentPageFilter]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setPage(currentPage + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setPage(currentPage - 1);
      }
    },
    [currentPage, setPage]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (error) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          background: 'var(--bg-primary)',
        }}
      >
        <BookOpen size={48} style={{ color: 'var(--text-muted)', opacity: 0.3 }} />
        <h1 style={{ fontSize: '20px', color: 'var(--text-primary)' }}>PDF Not Found</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{error}</p>
        <button onClick={() => router.push('/')} className="btn-primary">
          Back to Library
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--bg-primary)',
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          height: '52px',
          flexShrink: 0,
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: '8px',
          zIndex: 10,
        }}
      >
        {/* Left sidebar toggle */}
        <button
          id="toggle-library-sidebar"
          onClick={toggleSidebar}
          className="btn-icon"
          aria-label="Toggle library sidebar"
          title="Toggle library sidebar"
          style={{ color: isSidebarOpen ? 'var(--accent)' : 'var(--text-muted)' }}
        >
          <PanelLeft size={16} />
        </button>

        {/* Document title */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {pdfMeta && (
            <span
              style={{
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '400px',
              }}
            >
              {pdfMeta.name.replace(/\.pdf$/i, '')}
            </span>
          )}
        </div>

        {/* Right actions */}
        <DarkModeToggle />
        <button
          id="toggle-notes-sidebar"
          onClick={toggleNotesSidebar}
          className="btn-icon"
          aria-label="Toggle notes sidebar"
          title="Toggle notes sidebar"
          style={{ color: isNotesSidebarOpen ? 'var(--accent)' : 'var(--text-muted)' }}
        >
          <PanelRight size={16} />
        </button>
      </header>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Sidebar — Library */}
        {isSidebarOpen && (
          <aside
            style={{
              width: '220px',
              flexShrink: 0,
              borderRight: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <ReaderSidebar activePDFId={id} />
          </aside>
        )}

        {/* Center — PDF Viewer */}
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            background: 'var(--bg-primary)',
          }}
        >
          {/* Viewer area */}
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            {isLoading ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: '3px solid var(--border)',
                    borderTopColor: 'var(--accent)',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  Loading your document...
                </p>
              </div>
            ) : blobUrl ? (
              <PDFViewer blobUrl={blobUrl} pdfId={id} startPage={pdfMeta?.lastPageRead || 1} />
            ) : null}
          </div>

          {/* Page Controls */}
          {!isLoading && blobUrl && (
            <div
              style={{
                flexShrink: 0,
                borderTop: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                padding: '10px 16px',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <PageControls />
            </div>
          )}
        </main>

        {/* Right Sidebar — Notes */}
        {isNotesSidebarOpen && pdfMeta && (
          <aside
            style={{
              width: '280px',
              flexShrink: 0,
              borderLeft: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <NotesSidebar pdf={pdfMeta} />
          </aside>
        )}
      </div>

      <ToastContainer />
    </div>
  );
}
