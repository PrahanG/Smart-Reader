'use client';

import { useState, useCallback, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { useReaderStore } from '@/store/useReaderStore';
import { updatePDFProgress } from '@/lib/db/pdfs';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  blobUrl: string;
  pdfId: string;
  startPage: number;
}

export function PDFViewer({ blobUrl, pdfId, startPage }: PDFViewerProps) {
  const { currentPage, setTotalPages, setPage, zoom, saveProgress } = useReaderStore();
  const [containerWidth, setContainerWidth] = useState(0);
  const [isPageLoading, setIsPageLoading] = useState(false);

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Auto-save on page change
  useEffect(() => {
    const timer = setTimeout(() => {
      saveProgress();
    }, 800);
    return () => clearTimeout(timer);
  }, [currentPage, saveProgress]);

  // Save on unmount
  useEffect(() => {
    return () => {
      saveProgress();
    };
  }, [saveProgress]);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setTotalPages(numPages);
    },
    [setTotalPages]
  );

  const pageWidth = Math.min(containerWidth * zoom, 1200);

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '20px 16px',
      }}
    >
      <Document
        file={blobUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', paddingTop: '80px' }}>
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
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading PDF...</p>
          </div>
        }
        error={
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--danger)' }}>
            <p style={{ fontSize: '16px', fontWeight: 600 }}>Failed to load PDF</p>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
              The file may be corrupted or unsupported.
            </p>
          </div>
        }
      >
        {containerWidth > 0 && (
          <Page
            pageNumber={currentPage}
            width={pageWidth}
            onRenderSuccess={() => setIsPageLoading(false)}
            onRenderError={() => setIsPageLoading(false)}
            loading={
              <div
                style={{
                  width: pageWidth || 600,
                  height: Math.round((pageWidth || 600) * 1.414),
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '2px solid var(--border)',
                    borderTopColor: 'var(--accent)',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
              </div>
            }
            renderAnnotationLayer={true}
            renderTextLayer={true}
          />
        )}
      </Document>
    </div>
  );
}
