# Smart Reader 📚

A fast, offline-capable personal PDF reading system that lives entirely in your browser.

## Features

- 📂 **PDF Upload** — Drag & drop or click to upload PDFs (stored locally in IndexedDB)
- 🔖 **Resume Reading** — Automatically remembers your exact page and resumes there
- 🗒️ **Notes Per Page** — Create, edit, and delete notes linked to specific pages
- 🔍 **Search** — Filter your library by filename
- 🌙 **Dark / Light Mode** — Preference saved across sessions
- ⌨️ **Keyboard Navigation** — Arrow keys to flip pages
- 📴 **Fully Offline** — No backend, no login, no internet needed

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS Variables |
| State | Zustand |
| Storage | IndexedDB via `idb` |
| PDF Rendering | `react-pdf` (pdf.js v5) |
| Upload | `react-dropzone` |

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## How Local Storage Works

All data is stored in **IndexedDB** inside your browser — nothing is ever sent to a server.

### IndexedDB Schema

**`pdfs` store** — stores each PDF as a `Blob` along with metadata:
```json
{
  "id": "uuid",
  "name": "document.pdf",
  "fileBlob": "<Blob>",
  "totalPages": 120,
  "lastPageRead": 34,
  "lastOpened": "2026-04-27T...",
  "createdAt": "2026-04-27T..."
}
```

**`notes` store** — stores notes linked to PDF pages:
```json
{
  "id": "uuid",
  "pdfId": "uuid",
  "pageNumber": 34,
  "content": "Important concept...",
  "createdAt": "2026-04-27T...",
  "updatedAt": "2026-04-27T..."
}
```

### Storage Limits

Browsers allow 50-80% of available disk space for IndexedDB by default. Very large PDFs (100MB+) may be slow to load. You will see a warning for files over 100MB.

### Clearing Data

To clear all data, open browser DevTools → Application → IndexedDB → `smart-reader-db` → Delete database.

## Folder Structure

```
smartreader/
├── app/
│   ├── layout.tsx          # Root layout with fonts + theme
│   ├── page.tsx            # Dashboard (home)
│   └── reader/[id]/
│       └── page.tsx        # PDF Reader
├── components/
│   ├── dashboard/          # Upload, PDF cards, search
│   ├── reader/             # Viewer, controls, sidebar
│   ├── notes/              # Note card, editor, sidebar
│   └── ui/                 # Shared UI (dark mode, modal, toast)
├── lib/
│   ├── db/                 # IndexedDB layer (pdfs, notes)
│   └── utils/              # Format helpers
├── store/                  # Zustand stores
└── types/                  # TypeScript interfaces
```

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `→` / `↓` | Next page |
| `←` / `↑` | Previous page |
| `Ctrl+Enter` | Save note (in editor) |
| `Esc` | Cancel note editing |
