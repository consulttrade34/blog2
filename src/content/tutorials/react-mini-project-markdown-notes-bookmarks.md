---
title: "Mini-Project 2: Build a Markdown Notes & Bookmark Manager in React"
slug: "react-mini-project-markdown-notes-bookmarks"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "project", "localstorage", "markdown"]
summary: "Build a local-first Markdown Notes & Bookmark Manager featuring live search, tag filtering, safe URL validation, versioned localStorage persistence, and validated JSON import/export."
readingTime: "14 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_notes_bookmarks_1798010563309.jpg"
---

In this second mini-project, we tie together every core React skill—strict TypeScript unions, controlled forms, immutable updates, derived filtering, `useEffect` cleanup, `useRef` focus and file triggers, and safe `localStorage` persistence—inside a genuinely useful local-first tool: a **Markdown Notes & Bookmark Manager**.

By the end of this guide, your app will support:

- Creating, tagging, and deleting both **Markdown notes** and **web bookmarks**.
- Safe rendering of Markdown notes (with zero `dangerouslySetInnerHTML` XSS risk) and `http:` / `https:` URL validation for bookmarks.
- Live search (`/` shortcut focuses the search input) combined with derived tag filters.
- Versioned `localStorage` persistence with runtime validation.
- Validated **JSON export and import** so users can back up or move their library across browsers.

## Project Structure & Optional Dependency

Start from a Vite `react-ts` project with Tailwind CSS. Install `react-markdown` so Markdown renders safely into real React elements instead of raw HTML strings:

```bash
npm install react-markdown
```

Organize the app into small, single-purpose modules:

```plaintext
src/
├── types.ts                  # Discriminated union & validation guards
├── lib/
│   └── storage.ts            # Versioned localStorage + JSON export/import
├── components/
│   ├── EntryForm.tsx         # Controlled form for notes & bookmarks
│   └── EntryCard.tsx         # Safe Markdown preview or bookmark card
└── App.tsx                   # Lifted state, search, tags, refs & actions
```

## Step 1: Data Models and Runtime Guards

Create `src/types.ts`. A discriminated union (`kind: 'note' | 'bookmark'`) ensures notes carry Markdown `body` while bookmarks carry a validated `url`. Putting runtime type guards right next to the types lets both `localStorage` loading and JSON file imports reuse the exact same validation logic.

```ts
// src/types.ts
export interface NoteEntry {
  id: string;
  kind: 'note';
  title: string;
  body: string;
  tags: string[];
  createdAt: string;
}

export interface BookmarkEntry {
  id: string;
  kind: 'bookmark';
  title: string;
  url: string;
  note: string;
  tags: string[];
  createdAt: string;
}

export type LibraryEntry = NoteEntry | BookmarkEntry;

export interface ExportBundle {
  version: 1;
  exportedAt: string;
  entries: LibraryEntry[];
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function isLibraryEntry(value: unknown): value is LibraryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;

  const hasBase =
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.title === 'string' &&
    record.title.trim().length > 0 &&
    isStringArray(record.tags) &&
    typeof record.createdAt === 'string';

  if (!hasBase) return false;

  if (record.kind === 'note') {
    return typeof record.body === 'string';
  }

  if (record.kind === 'bookmark') {
    return (
      typeof record.url === 'string' &&
      isSafeHttpUrl(record.url) &&
      typeof record.note === 'string'
    );
  }

  return false;
}

export function isLibraryEntryArray(value: unknown): value is LibraryEntry[] {
  return Array.isArray(value) && value.every(isLibraryEntry);
}

export function parseTagsInput(raw: string): string[] {
  const unique = new Set(
    raw
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
  );
  return Array.from(unique);
}
```

Checking `isSafeHttpUrl` blocks dangerous schemes like `javascript:` or `data:` both when a user saves a new bookmark and when importing an untrusted JSON backup file.

## Step 2: Safe `localStorage` and JSON Import/Export Helpers

Create `src/lib/storage.ts`. Notice how export creates a temporary `Blob` URL and revokes it immediately afterward to free memory, while import validates the parsed JSON envelope before accepting a single entry.

```ts
// src/lib/storage.ts
import {
  isLibraryEntryArray,
  type ExportBundle,
  type LibraryEntry,
} from '../types';

const STORAGE_KEY = 'codefield:notes-bookmarks:v1';

export function loadEntries(fallback: LibraryEntry[]): LibraryEntry[] {
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    return isLibraryEntryArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveEntries(entries: LibraryEntry[]): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Gracefully skip if storage quota is full or blocked
  }
}

export function exportEntriesToJson(entries: LibraryEntry[]): void {
  const bundle: ExportBundle = {
    version: 1,
    exportedAt: new Date().toISOString(),
    entries,
  };

  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `notes-bookmarks-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedJson(
  rawText: string
): { ok: true; entries: LibraryEntry[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Selected file is not valid JSON.' };
  }

  // Accept either a versioned ExportBundle or a plain array of entries
  if (isLibraryEntryArray(parsed)) {
    return { ok: true, entries: parsed };
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const candidate = parsed as Record<string, unknown>;
    if (candidate.version === 1 && isLibraryEntryArray(candidate.entries)) {
      return { ok: true, entries: candidate.entries };
    }
  }

  return {
    ok: false,
    error: 'JSON file does not match the expected notes & bookmarks format.',
  };
}
```

## Step 3: Build the Controlled Entry Form

Create `src/components/EntryForm.tsx` with a segmented switcher between **Markdown Note** and **Bookmark**, inline validation, and clean callback submission (`onAdd`).

```tsx
// src/components/EntryForm.tsx
import { useState, type FormEvent } from 'react';
import {
  isSafeHttpUrl,
  parseTagsInput,
  type LibraryEntry,
} from '../types';

interface EntryFormProps {
  onAdd: (entry: LibraryEntry) => void;
}

export function EntryForm({ onAdd }: EntryFormProps) {
  const [kind, setKind] = useState<'note' | 'bookmark'>('note');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (trimmedTitle.length < 2) {
      setError('Enter a title of at least 2 characters.');
      return;
    }

    const tags = parseTagsInput(tagsInput);
    const base = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      tags,
      createdAt: new Date().toISOString(),
    };

    if (kind === 'bookmark') {
      const trimmedUrl = url.trim();
      if (!isSafeHttpUrl(trimmedUrl)) {
        setError('Enter a valid URL starting with http:// or https://.');
        return;
      }
      onAdd({ ...base, kind: 'bookmark', url: trimmedUrl, note: body.trim() });
    } else {
      if (!body.trim()) {
        setError('Write a short Markdown note before saving.');
        return;
      }
      onAdd({ ...base, kind: 'note', body: body.trim() });
    }

    setTitle('');
    setBody('');
    setUrl('');
    setTagsInput('');
    setError(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="inline-flex rounded-lg bg-slate-100 p-1">
        {(['note', 'bookmark'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              setKind(option);
              setError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              kind === option
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {option === 'note' ? 'Markdown note' : 'Bookmark'}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={kind === 'note' ? 'Note title' : 'Bookmark title'}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      {kind === 'bookmark' ? (
        <input
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://react.dev/learn"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
        />
      ) : null}

      <textarea
        rows={kind === 'note' ? 4 : 2}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={
          kind === 'note'
            ? 'Write Markdown (**bold**, `code`, - lists)...'
            : 'Optional note about why this link is useful'
        }
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={tagsInput}
          onChange={(event) => setTagsInput(event.target.value)}
          placeholder="Tags separated by commas (react, hooks)"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap"
        >
          Save {kind}
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}
```

## Step 4: Render Safe Markdown and Bookmark Cards

Create `src/components/EntryCard.tsx`. `react-markdown` converts Markdown into safe React elements directly, blocking raw script injection automatically even on imported JSON files.

```tsx
// src/components/EntryCard.tsx
import ReactMarkdown from 'react-markdown';
import type { LibraryEntry } from '../types';

interface EntryCardProps {
  entry: LibraryEntry;
  onTagClick: (tag: string) => void;
  onDelete: (id: string) => void;
}

export function EntryCard({ entry, onTagClick, onDelete }: EntryCardProps) {
  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-blue-700">
            {entry.kind === 'note' ? 'Note' : 'Bookmark'}
          </span>
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            className="text-xs text-slate-500 hover:text-red-700"
          >
            Delete
          </button>
        </div>

        <h3 className="mt-2 text-base font-semibold text-slate-900">
          {entry.title}
        </h3>

        {entry.kind === 'note' ? (
          <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-600 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:font-mono [&_code]:text-xs [&_ul]:list-disc [&_ul]:pl-5">
            <ReactMarkdown>{entry.body}</ReactMarkdown>
          </div>
        ) : (
          <div className="mt-2 space-y-2 text-sm text-slate-600">
            <a
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate font-mono text-xs text-blue-700 hover:underline"
            >
              {entry.url}
            </a>
            {entry.note ? <p>{entry.note}</p> : null}
          </div>
        )}
      </div>

      {entry.tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {entry.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className="hover:text-blue-700 hover:underline"
            >
              #{tag}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}
```

## Step 5: Assemble Search, Tag Filters, Persistence, and Import/Export

Finally, wire everything inside `src/App.tsx`. Notice how `availableTags` and `visibleEntries` are **derived during render**, `searchRef` focuses search on `/`, and `fileInputRef` triggers the native JSON file picker from a clean button.

```tsx
// src/App.tsx
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { LibraryEntry } from './types';
import {
  exportEntriesToJson,
  loadEntries,
  parseImportedJson,
  saveEntries,
} from './lib/storage';
import { EntryForm } from './components/EntryForm';
import { EntryCard } from './components/EntryCard';

const STARTER_ENTRIES: LibraryEntry[] = [
  {
    id: 'starter-note-1',
    kind: 'note',
    title: 'React state immutability reminder',
    body: 'Prefer `[...items]` or `items.toSorted()` instead of mutating state arrays with `push()` or `sort()`.',
    tags: ['react', 'state'],
    createdAt: '2026-12-22T09:00:00.000Z',
  },
  {
    id: 'starter-bookmark-1',
    kind: 'bookmark',
    title: 'React Reference Documentation',
    url: 'https://react.dev/reference/react',
    note: 'Official API reference for hooks and components.',
    tags: ['react', 'docs'],
    createdAt: '2026-12-22T09:05:00.000Z',
  },
];

export default function App() {
  const [entries, setEntries] = useState<LibraryEntry[]>(() =>
    loadEntries(STARTER_ENTRIES)
  );
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('All');
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null
  );

  const searchRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const inField =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (event.key === '/' && !inField) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    entries.forEach((entry) => entry.tags.forEach((tag) => tagSet.add(tag)));
    return ['All', ...Array.from(tagSet).sort()];
  }, [entries]);

  const visibleEntries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesTag = activeTag === 'All' || entry.tags.includes(activeTag);
      if (!matchesTag) return false;
      if (!normalized) return true;

      const bodyText = entry.kind === 'note' ? entry.body : `${entry.url} ${entry.note}`;
      return (
        entry.title.toLowerCase().includes(normalized) ||
        bodyText.toLowerCase().includes(normalized) ||
        entry.tags.some((tag) => tag.includes(normalized))
      );
    });
  }, [entries, query, activeTag]);

  function handleAdd(entry: LibraryEntry) {
    setEntries((prev) => [entry, ...prev]);
    setStatus({ kind: 'ok', text: `Saved "${entry.title}".` });
  }

  function handleDelete(id: string) {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // Allow re-selecting the same file later
    if (!file) return;

    const text = await file.text();
    const result = parseImportedJson(text);

    if (!result.ok) {
      setStatus({ kind: 'error', text: result.error });
      return;
    }

    setEntries((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const newOnes = result.entries.filter((item) => !existingIds.has(item.id));
      return [...newOnes, ...prev];
    });

    setStatus({
      kind: 'ok',
      text: `Imported validated entries from ${file.name}.`,
    });
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Notes & Bookmarks
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Local-first Markdown snippets and web links stored in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Import JSON
          </button>
          <button
            type="button"
            onClick={() => exportEntriesToJson(entries)}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Export JSON
          </button>
        </div>
      </header>

      {status ? (
        <p
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`mt-5 rounded-lg border px-4 py-2.5 text-xs font-medium ${
            status.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          {status.text}
        </p>
      ) : null}

      <section className="mt-6">
        <EntryForm onAdd={handleAdd} />
      </section>

      <section className="mt-10 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Press / to search notes, URLs, or tags..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm sm:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTag === tag
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {tag === 'All' ? 'All' : `#${tag}`}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visibleEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onTagClick={setActiveTag}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-12 text-center text-sm text-slate-600">
            No notes or bookmarks matched your filter.
          </p>
        )}
      </section>
    </main>
  );
}
```

## Stretch Ideas to Build Next

- **Edit mode in place:** store `editingId: string | null` and pre-fill `EntryForm` when clicking an "Edit" button.
- **Pin favorites:** add `pinned?: boolean` and sort pinned items first using `[...visibleEntries].sort(...)`.
- **Replace vs merge on import:** let users choose whether an imported JSON bundle merges new entries or replaces the entire library.
- **Live Markdown preview tab:** add a `Write | Preview` toggle inside `EntryForm` rendering `<ReactMarkdown>{body}</ReactMarkdown>` side by side.
