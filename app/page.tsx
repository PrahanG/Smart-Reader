'use client';

import { useEffect } from 'react';
import { BookOpen, Library } from 'lucide-react';
import { usePDFStore } from '@/store/usePDFStore';
import { PDFCard } from '@/components/dashboard/PDFCard';
import { SearchBar } from '@/components/dashboard/SearchBar';
import { UploadButton } from '@/components/dashboard/UploadButton';
import { DarkModeToggle } from '@/components/ui/DarkModeToggle';
import { ToastContainer } from '@/components/ui/Toast';

export default function DashboardPage() {
  const { loadPDFs, isLoading, filteredPDFs, searchQuery } = usePDFStore();

  useEffect(() => {
    loadPDFs();
  }, [loadPDFs]);

  const pdfs = filteredPDFs();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            padding: '0 24px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={16} style={{ color: 'white' }} />
            </div>
            <span
              style={{
                fontSize: '16px',
                fontWeight: 700,
                background: 'linear-gradient(135deg, var(--text-primary), var(--accent))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontFamily: 'var(--font-playfair)',
              }}
            >
              Smart Reader
            </span>
          </div>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: '440px' }}>
            <SearchBar />
          </div>

          {/* Actions */}
          <DarkModeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '32px 24px',
        }}
      >
        {/* Page Title */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <Library size={20} style={{ color: 'var(--accent)' }} />
            <h1 style={{ fontSize: '22px', color: 'var(--text-primary)' }}>Your Library</h1>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            {isLoading
              ? 'Loading...'
              : searchQuery
              ? `${pdfs.length} result${pdfs.length !== 1 ? 's' : ''} for "${searchQuery}"`
              : pdfs.length === 0
              ? 'Upload your first PDF to get started'
              : `${pdfs.length} document${pdfs.length !== 1 ? 's' : ''} in your library`}
          </p>
        </div>

        {/* Upload Zone */}
        {!searchQuery && (
          <div style={{ marginBottom: '32px' }}>
            <UploadButton />
          </div>
        )}

        {/* PDF Grid */}
        {isLoading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: '200px',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  animation: 'pulse 1.5s ease-in-out infinite',
                }}
              />
            ))}
            <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
          </div>
        ) : pdfs.length === 0 ? (
          <div
            className="fade-in"
            style={{
              textAlign: 'center',
              padding: '80px 24px',
              color: 'var(--text-muted)',
            }}
          >
            <BookOpen size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
            <h2 style={{ fontSize: '18px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              {searchQuery ? 'No PDFs match your search' : 'Your library is empty'}
            </h2>
            <p style={{ fontSize: '14px' }}>
              {searchQuery
                ? 'Try a different search term'
                : 'Drag & drop a PDF file above to get started'}
            </p>
          </div>
        ) : (
          <div
            className="fade-in"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
            }}
          >
            {pdfs.map((pdf) => (
              <PDFCard key={pdf.id} pdf={pdf} />
            ))}
          </div>
        )}
      </main>

      <ToastContainer />
    </div>
  );
}
