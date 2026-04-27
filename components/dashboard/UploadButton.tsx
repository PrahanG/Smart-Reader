'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText } from 'lucide-react';
import { usePDFStore } from '@/store/usePDFStore';
import { toast } from '@/components/ui/Toast';

export function UploadButton() {
  const { uploadPDF } = usePDFStore();
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
      if (file.type !== 'application/pdf') {
        toast(`"${file.name}" is not a PDF file.`, 'error');
        continue;
      }
      if (file.size > 100 * 1024 * 1024) {
        toast(`"${file.name}" is larger than 100MB. This may be slow.`, 'info');
      }
      setIsUploading(true);
      try {
        const id = await uploadPDF(file);
        if (id) {
          toast(`"${file.name}" uploaded successfully!`, 'success');
        } else {
          toast(`Failed to upload "${file.name}".`, 'error');
        }
      } finally {
        setIsUploading(false);
      }
    }
  }, [uploadPDF]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    disabled: isUploading,
    multiple: true,
  });

  return (
    <div
      {...getRootProps()}
      id="pdf-upload-zone"
      style={{
        border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '40px 24px',
        textAlign: 'center',
        cursor: isUploading ? 'wait' : 'pointer',
        background: isDragActive ? 'var(--accent-light)' : 'var(--bg-card)',
        transition: 'all var(--transition)',
        boxShadow: isDragActive ? 'var(--shadow-glow)' : 'none',
      }}
    >
      <input {...getInputProps()} id="pdf-file-input" />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: isDragActive ? 'var(--accent)' : 'var(--accent-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all var(--transition)',
          }}
        >
          {isDragActive ? (
            <FileText size={24} style={{ color: 'white' }} />
          ) : (
            <Upload size={24} style={{ color: 'var(--accent)' }} />
          )}
        </div>
        <div>
          <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {isUploading ? 'Uploading...' : isDragActive ? 'Drop PDF here' : 'Upload PDFs'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Drag & drop or click to browse — stored privately in your browser
          </p>
        </div>
      </div>
    </div>
  );
}
