'use client';

import { StickyNote, Filter } from 'lucide-react';
import { useNotesStore } from '@/store/useNotesStore';
import { useReaderStore } from '@/store/useReaderStore';
import { NoteCard } from './NoteCard';
import { NoteEditor } from './NoteEditor';
import type { PDFMeta } from '@/types';

interface NotesSidebarProps {
  pdf: PDFMeta;
}

export function NotesSidebar({ pdf }: NotesSidebarProps) {
  const { filterByCurrentPage, setFilterByCurrentPage, getFilteredNotes } = useNotesStore();
  const { currentPage } = useReaderStore();
  const filteredNotes = getFilteredNotes();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <StickyNote size={15} style={{ color: 'var(--accent)' }} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Notes</span>
            {filteredNotes.length > 0 && (
              <span className="badge badge-accent">{filteredNotes.length}</span>
            )}
          </div>
          <button
            id="filter-notes-toggle"
            onClick={() => setFilterByCurrentPage(!filterByCurrentPage)}
            className="btn-ghost"
            style={{
              fontSize: '11px',
              padding: '4px 10px',
              background: filterByCurrentPage ? 'var(--accent-light)' : 'transparent',
              borderColor: filterByCurrentPage ? 'var(--border-active)' : 'var(--border)',
              color: filterByCurrentPage ? 'var(--accent)' : 'var(--text-muted)',
            }}
            title="Filter notes by current page"
            aria-pressed={filterByCurrentPage}
          >
            <Filter size={11} />
            Page {currentPage}
          </button>
        </div>

        {/* Add new note */}
        <NoteEditor pdfId={pdf.id} />
      </div>

      {/* Notes list */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {filteredNotes.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 16px',
              color: 'var(--text-muted)',
            }}
          >
            <StickyNote size={28} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
            <p style={{ fontSize: '13px' }}>
              {filterByCurrentPage
                ? `No notes for page ${currentPage}`
                : 'No notes yet. Add your first note above!'}
            </p>
          </div>
        ) : (
          filteredNotes.map((note) => <NoteCard key={note.id} note={note} />)
        )}
      </div>
    </div>
  );
}
