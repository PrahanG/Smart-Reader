'use client';

import { Search, X } from 'lucide-react';
import { usePDFStore } from '@/store/usePDFStore';

export function SearchBar() {
  const { searchQuery, setSearchQuery } = usePDFStore();

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
      <Search
        size={16}
        style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-muted)',
          pointerEvents: 'none',
        }}
      />
      <input
        id="pdf-search-input"
        type="text"
        placeholder="Search your library..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="input-field"
        style={{ paddingLeft: '38px', paddingRight: searchQuery ? '38px' : '14px' }}
        aria-label="Search PDFs"
      />
      {searchQuery && (
        <button
          id="search-clear-btn"
          onClick={() => setSearchQuery('')}
          style={{
            position: 'absolute',
            right: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            display: 'flex',
            cursor: 'pointer',
          }}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
