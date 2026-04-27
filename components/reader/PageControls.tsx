'use client';

import { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { useReaderStore } from '@/store/useReaderStore';

export function PageControls() {
  const { currentPage, totalPages, zoom, setPage, setZoom } = useReaderStore();
  const [inputVal, setInputVal] = useState(String(currentPage));

  useEffect(() => {
    setInputVal(String(currentPage));
  }, [currentPage]);

  const handlePageInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const n = parseInt(inputVal, 10);
      if (!isNaN(n)) setPage(n);
    }
  };

  const handlePageBlur = () => {
    const n = parseInt(inputVal, 10);
    if (!isNaN(n)) setPage(n);
    else setInputVal(String(currentPage));
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 12px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {/* Previous */}
      <button
        id="prev-page-btn"
        onClick={() => setPage(currentPage - 1)}
        disabled={currentPage <= 1}
        className="btn-icon"
        aria-label="Previous page"
        title="Previous page (←)"
        style={{ opacity: currentPage <= 1 ? 0.4 : 1 }}
      >
        <ChevronLeft size={16} />
      </button>

      {/* Page input */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <input
          id="page-number-input"
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handlePageInput}
          onBlur={handlePageBlur}
          onFocus={(e) => e.target.select()}
          style={{
            width: '44px',
            padding: '5px 8px',
            background: 'var(--bg-input)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            textAlign: 'center',
            outline: 'none',
          }}
          aria-label="Current page"
        />
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          / {totalPages || '—'}
        </span>
      </div>

      {/* Next */}
      <button
        id="next-page-btn"
        onClick={() => setPage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="btn-icon"
        aria-label="Next page"
        title="Next page (→)"
        style={{ opacity: currentPage >= totalPages ? 0.4 : 1 }}
      >
        <ChevronRight size={16} />
      </button>

      {/* Divider */}
      <div style={{ width: '1px', height: '20px', background: 'var(--border)', margin: '0 4px' }} />

      {/* Zoom out */}
      <button
        id="zoom-out-btn"
        onClick={() => setZoom(zoom - 0.15)}
        disabled={zoom <= 0.5}
        className="btn-icon"
        aria-label="Zoom out"
        title="Zoom out"
        style={{ opacity: zoom <= 0.5 ? 0.4 : 1 }}
      >
        <ZoomOut size={15} />
      </button>

      {/* Zoom label */}
      <span
        style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          minWidth: '38px',
          textAlign: 'center',
        }}
      >
        {Math.round(zoom * 100)}%
      </span>

      {/* Zoom in */}
      <button
        id="zoom-in-btn"
        onClick={() => setZoom(zoom + 0.15)}
        disabled={zoom >= 3.0}
        className="btn-icon"
        aria-label="Zoom in"
        title="Zoom in"
        style={{ opacity: zoom >= 3.0 ? 0.4 : 1 }}
      >
        <ZoomIn size={15} />
      </button>

      {/* Reset zoom */}
      <button
        id="zoom-reset-btn"
        onClick={() => setZoom(1.0)}
        className="btn-icon"
        aria-label="Reset zoom"
        title="Reset zoom"
        style={{ opacity: zoom === 1.0 ? 0.4 : 1 }}
      >
        <RotateCcw size={13} />
      </button>
    </div>
  );
}
