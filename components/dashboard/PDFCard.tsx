'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Trash2, BookOpen, Clock, BookMarked, Pencil, Check, X } from 'lucide-react';
import { usePDFStore } from '@/store/usePDFStore';
import { formatDate } from '@/lib/utils/format';
import { toast } from '@/components/ui/Toast';
import type { PDFMeta } from '@/types';

interface PDFCardProps {
  pdf: PDFMeta;
}

export function PDFCard({ pdf }: PDFCardProps) {
  const { removePDF, openPDF, renamePDF } = usePDFStore();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(pdf.name.replace(/\.pdf$/i, ''));

  const handleRename = async (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (!editName.trim()) {
      setIsEditing(false);
      setEditName(pdf.name.replace(/\.pdf$/i, ''));
      return;
    }
    await renamePDF(pdf.id, editName.trim());
    setIsEditing(false);
    toast(`Renamed to "${editName.trim()}"`, 'success');
  };

  const progress = pdf.totalPages > 0
    ? Math.round((pdf.lastPageRead / pdf.totalPages) * 100)
    : 0;

  const handleOpen = async () => {
    await openPDF(pdf.id);
    router.push(`/reader/${pdf.id}`);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete "${pdf.name}"? All notes will also be removed.`)) {
      await removePDF(pdf.id);
      toast(`"${pdf.name}" deleted.`, 'info');
    }
  };

  return (
    <div
      className="card"
      id={`pdf-card-${pdf.id}`}
      style={{ padding: '20px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
      onClick={handleOpen}
    >
      {/* Accent top bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: `linear-gradient(90deg, var(--accent), transparent)`,
          opacity: progress > 0 ? 1 : 0,
          width: `${progress}%`,
          transition: 'width 0.5s ease',
        }}
      />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
        <div
          style={{
            width: '44px',
            height: '52px',
            borderRadius: '6px',
            background: 'var(--accent-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: '1px solid var(--border-active)',
          }}
        >
          <FileText size={20} style={{ color: 'var(--accent)' }} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {isEditing ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <input
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename(e);
                  if (e.key === 'Escape') {
                    setIsEditing(false);
                    setEditName(pdf.name.replace(/\.pdf$/i, ''));
                  }
                }}
                onClick={(e) => e.stopPropagation()}
                className="input-field"
                style={{ padding: '4px 8px', fontSize: '14px', height: '28px' }}
              />
              <button
                onClick={handleRename}
                className="btn-icon"
                style={{ width: '28px', height: '28px', color: 'var(--success)', flexShrink: 0 }}
              >
                <Check size={14} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(false);
                  setEditName(pdf.name.replace(/\.pdf$/i, ''));
                }}
                className="btn-icon"
                style={{ width: '28px', height: '28px', flexShrink: 0 }}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  fontFamily: 'var(--font-inter)',
                }}
                title={pdf.name}
              >
                {pdf.name.replace(/\.pdf$/i, '')}
              </h3>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className="btn-icon"
                style={{ width: '24px', height: '24px', flexShrink: 0, border: 'none', background: 'transparent' }}
                title="Rename PDF"
              >
                <Pencil size={12} style={{ color: 'var(--text-muted)' }} />
              </button>
            </div>
          )}
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {pdf.totalPages > 0 ? `${pdf.totalPages} pages` : 'Processing...'}
          </p>
        </div>

        <button
          id={`delete-pdf-${pdf.id}`}
          onClick={handleDelete}
          className="btn-icon"
          style={{ width: '30px', height: '30px', flexShrink: 0, color: 'var(--text-muted)' }}
          aria-label={`Delete ${pdf.name}`}
          title="Delete PDF"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Progress bar */}
      {pdf.totalPages > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div
            style={{
              height: '4px',
              background: 'var(--bg-input)',
              borderRadius: '99px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                background: 'linear-gradient(90deg, var(--accent), #a78bfa)',
                borderRadius: '99px',
                transition: 'width 0.5s ease',
              }}
            />
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '5px' }}>
            {progress}% complete
          </p>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <BookMarked size={12} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Page {pdf.lastPageRead}
            {pdf.totalPages > 0 ? ` / ${pdf.totalPages}` : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {formatDate(pdf.lastOpened)}
          </span>
        </div>
      </div>

      {/* Open button overlay on hover */}
      <button
        className="btn-primary"
        id={`open-pdf-${pdf.id}`}
        onClick={handleOpen}
        style={{
          width: '100%',
          marginTop: '14px',
          justifyContent: 'center',
          fontSize: '13px',
          padding: '9px',
        }}
      >
        <BookOpen size={14} />
        {pdf.lastPageRead > 1 ? `Resume at page ${pdf.lastPageRead}` : 'Start Reading'}
      </button>
    </div>
  );
}
