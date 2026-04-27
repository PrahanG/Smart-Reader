'use client';

import { useState } from 'react';
import { Pencil, Trash2, Check, X, BookMarked } from 'lucide-react';
import { useNotesStore } from '@/store/useNotesStore';
import { useReaderStore } from '@/store/useReaderStore';
import { formatDate } from '@/lib/utils/format';
import type { Note } from '@/types';

interface NoteCardProps {
  note: Note;
}

export function NoteCard({ note }: NoteCardProps) {
  const { updateNote, deleteNote } = useNotesStore();
  const { setPage } = useReaderStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(note.content);

  const handleSave = async () => {
    if (editContent.trim()) {
      await updateNote(note.id, editContent.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(note.content);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (confirm('Delete this note?')) {
      await deleteNote(note.id);
    }
  };

  const handleJumpToPage = () => {
    setPage(note.pageNumber);
  };

  return (
    <div
      id={`note-card-${note.id}`}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '12px',
        transition: 'border-color var(--transition)',
      }}
    >
      {/* Note header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <button
          id={`note-jump-${note.id}`}
          onClick={handleJumpToPage}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            background: 'var(--accent-light)',
            border: '1px solid var(--border-active)',
            borderRadius: '99px',
            padding: '2px 8px',
            cursor: 'pointer',
            transition: 'all var(--transition)',
          }}
          title={`Jump to page ${note.pageNumber}`}
        >
          <BookMarked size={11} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent)' }}>
            p.{note.pageNumber}
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {!isEditing && (
            <>
              <button
                id={`note-edit-${note.id}`}
                onClick={() => setIsEditing(true)}
                className="btn-icon"
                style={{ width: '26px', height: '26px' }}
                aria-label="Edit note"
                title="Edit note"
              >
                <Pencil size={12} />
              </button>
              <button
                id={`note-delete-${note.id}`}
                onClick={handleDelete}
                className="btn-icon"
                style={{ width: '26px', height: '26px', color: 'var(--danger)' }}
                aria-label="Delete note"
                title="Delete note"
              >
                <Trash2 size={12} />
              </button>
            </>
          )}
          {isEditing && (
            <>
              <button
                id={`note-save-${note.id}`}
                onClick={handleSave}
                className="btn-icon"
                style={{ width: '26px', height: '26px', color: 'var(--success)' }}
                aria-label="Save note"
                title="Save"
              >
                <Check size={12} />
              </button>
              <button
                id={`note-cancel-${note.id}`}
                onClick={handleCancel}
                className="btn-icon"
                style={{ width: '26px', height: '26px' }}
                aria-label="Cancel edit"
                title="Cancel"
              >
                <X size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      {isEditing ? (
        <textarea
          id={`note-textarea-${note.id}`}
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) handleSave();
            if (e.key === 'Escape') handleCancel();
          }}
          className="input-field"
          rows={3}
          style={{ resize: 'vertical', fontSize: '13px', lineHeight: '1.5' }}
          autoFocus
          aria-label="Edit note content"
        />
      ) : (
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-primary)',
            lineHeight: '1.6',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {note.content}
        </p>
      )}

      {/* Timestamp */}
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
        {formatDate(note.updatedAt !== note.createdAt ? note.updatedAt : note.createdAt)}
        {note.updatedAt !== note.createdAt && ' (edited)'}
      </p>
    </div>
  );
}
