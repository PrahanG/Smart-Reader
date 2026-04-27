'use client';

import { useRouter } from 'next/navigation';
import { FileText, ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { usePDFStore } from '@/store/usePDFStore';
import { formatDate } from '@/lib/utils/format';

interface ReaderSidebarProps {
  activePDFId: string;
}

export function ReaderSidebar({ activePDFId }: ReaderSidebarProps) {
  const { pdfs, openPDF } = usePDFStore();
  const router = useRouter();

  const handleOpen = async (id: string) => {
    await openPDF(id);
    router.push(`/reader/${id}`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <button
          id="back-to-library-btn"
          onClick={() => router.push('/')}
          className="btn-icon"
          aria-label="Back to library"
          title="Back to library"
          style={{ flexShrink: 0 }}
        >
          <ArrowLeft size={15} />
        </button>
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
          Library
        </span>
      </div>

      {/* PDF List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
        {pdfs.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '16px', textAlign: 'center' }}>
            No PDFs yet
          </p>
        ) : (
          pdfs.map((pdf) => (
            <button
              key={pdf.id}
              id={`sidebar-pdf-${pdf.id}`}
              onClick={() => handleOpen(pdf.id)}
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: pdf.id === activePDFId ? 'var(--accent-light)' : 'transparent',
                border: `1px solid ${pdf.id === activePDFId ? 'var(--border-active)' : 'transparent'}`,
                textAlign: 'left',
                transition: 'all var(--transition)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                if (pdf.id !== activePDFId) {
                  (e.currentTarget as HTMLElement).style.background = 'var(--bg-card-hover)';
                }
              }}
              onMouseLeave={(e) => {
                if (pdf.id !== activePDFId) {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText
                  size={14}
                  style={{ color: pdf.id === activePDFId ? 'var(--accent)' : 'var(--text-muted)', flexShrink: 0 }}
                />
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 500,
                    color: pdf.id === activePDFId ? 'var(--accent)' : 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {pdf.name.replace(/\.pdf$/i, '')}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '22px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  p.{pdf.lastPageRead}{pdf.totalPages > 0 ? `/${pdf.totalPages}` : ''}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>·</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {formatDate(pdf.lastOpened)}
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
