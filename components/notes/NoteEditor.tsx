'use client';

import { useState } from 'react';
import { Plus, BookMarked } from 'lucide-react';
import { useNotesStore } from '@/store/useNotesStore';
import { useReaderStore } from '@/store/useReaderStore';
import { toast } from '@/components/ui/Toast';

interface NoteEditorProps {
  pdfId: string;
}

export function NoteEditor({ pdfId }: NoteEditorProps) {
  const { addNote } = useNotesStore();
  const { currentPage } = useReaderStore();
  const [content, setContent] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!content.trim()) return;
    setIsSaving(true);
    try {
      await addNote(pdfId, currentPage, content);
      setContent('');
      setIsExpanded(false);
      toast('Note saved!', 'success');
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) handleSave();
    if (e.key === 'Escape') {
      setIsExpanded(false);
      setContent('');
    }
  };

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        transition: 'all var(--transition)',
      }}
    >
      {!isExpanded ? (
        <button
          id="add-note-btn"
          onClick={() => setIsExpanded(true)}
          style={{
            width: '100%',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '13px',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all var(--transition)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <Plus size={14} />
          Add note for page {currentPage}...
        </button>
      ) : (
        <div style={{ padding: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <BookMarked size={12} style={{ color: 'var(--accent)' }} />
            <span style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 600 }}>
              Note for page {currentPage}
            </span>
          </div>
          <textarea
            id="note-content-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input-field"
            placeholder="Write your note... (Ctrl+Enter to save)"
            rows={4}
            style={{ resize: 'vertical', fontSize: '13px', lineHeight: '1.5', marginBottom: '8px' }}
            autoFocus
            aria-label="New note content"
          />
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              id="cancel-note-btn"
              onClick={() => { setIsExpanded(false); setContent(''); }}
              className="btn-ghost"
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              Cancel
            </button>
            <button
              id="save-note-btn"
              onClick={handleSave}
              disabled={!content.trim() || isSaving}
              className="btn-primary"
              style={{ fontSize: '12px', padding: '6px 12px', opacity: !content.trim() ? 0.5 : 1 }}
            >
              {isSaving ? 'Saving...' : 'Save note'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
