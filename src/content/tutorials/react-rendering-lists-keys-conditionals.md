---
title: "Rendering Lists, Stable Keys, and Conditional Rendering in React"
slug: "react-rendering-lists-keys-conditionals"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "lists", "keys", "jsx"]
summary: "Master everyday React rendering patterns: transforming data arrays with .map(), choosing stable key props to prevent UI bugs, and writing clean conditional JSX with &&, ternaries, and early returns."
readingTime: "9 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_lists_rendering_1798008389273.jpg"
---

Almost every real React screen boils down to two jobs: turning arrays of data into repeating UI elements and deciding which elements should appear right now. Although `.map()`, `key`, `&&`, and ternaries look tiny on paper, subtle mistakes with them account for a surprising share of React state bugs and messy JSX.

This guide walks through each pattern practically using TypeScript examples—covering array rendering, how React's reconciliation relies on stable keys, why array indices or random keys break interactive lists, and how to keep conditional rendering clear and bug-free.

## Rendering Lists with `.map()` and `.filter()`

In React, you render repeating elements by transforming a plain JavaScript array into an array of JSX elements with `.map()`. Always return semantic HTML (such as `<li>` inside `<ul>`, or `<article>` cards inside a grid container) and attach a unique `key` directly to the outermost element returned inside `.map()`.

```tsx
interface Task {
  id: string;
  title: string;
  category: 'frontend' | 'backend' | 'ops';
  completed: boolean;
}

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
}

export function TaskList({ tasks, onToggle }: TaskListProps) {
  const openTasks = tasks.filter((task) => !task.completed);

  if (openTasks.length === 0) {
    return (
      <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
        All tasks are complete.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {openTasks.map((task) => (
        <li key={task.id} className="flex items-center justify-between gap-4 py-3.5">
          <div>
            <p className="text-sm font-medium text-slate-900">{task.title}</p>
            <p className="text-xs text-slate-500">{task.category}</p>
          </div>
          <button
            type="button"
            onClick={() => onToggle(task.id)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Mark done
          </button>
        </li>
      ))}
    </ul>
  );
}
```

Separating the `.filter()` step above the JSX keeps the markup easy to scan and lets you handle the empty state cleanly with an early `return` before rendering an empty `<ul></ul>`.

### Returning Multiple Siblings per Item with `Fragment`

If each list item needs to render two adjacent sibling elements—such as a `<dt>` and `<dd>` inside a definition list—you cannot use the shorthand `<>...</>` syntax because it does not accept attributes. Import `Fragment` from React and attach the `key` there instead:

```tsx
import { Fragment } from 'react';

interface SpecRow {
  id: string;
  label: string;
  value: string;
}

export function SpecList({ rows }: { rows: SpecRow[] }) {
  return (
    <dl className="grid grid-cols-2 gap-y-3 text-sm">
      {rows.map((row) => (
        <Fragment key={row.id}>
          <dt className="font-medium text-slate-600">{row.label}</dt>
          <dd className="text-slate-900">{row.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
```

## Why Stable `key` Props Matter

Keys give each element in a list a persistent identity across renders so React knows which items stayed the same, moved, were added, or were deleted.

Notice two rules that beginners frequently miss:

1. **Keys are scoped to siblings only.** Two different `<ul>` lists on the same page can safely use the same IDs.
2. **Keys are not passed as regular props.** Inside a child component, `props.key` is `undefined`. If the child needs its own ID (for example, to call `onDelete(id)`), pass `id={item.id}` explicitly alongside `key={item.id}`.

### What Goes Wrong with Array Index Keys

Suppose you render a list of editable rows using `key={index}`. When the user deletes the **first** row, every remaining item shifts up by one index: row 2 becomes index `0`, row 3 becomes index `1`, and so on.

Because React matches components purely by `key`, it keeps the DOM nodes and uncontrolled local state (like text typed into an `<input>` or focus state) attached to index `0` while swapping in row 2's props. The result is typed notes or open toggles appearing on the wrong item.

### What Goes Wrong with Random Keys Inside Render

Writing `key={Math.random()}` or `key={crypto.randomUUID()}` inside `.map()` is even worse than using the index. Every re-render generates brand-new keys, forcing React to unmount and recreate every single DOM node from scratch—destroying input focus, resetting local state, and hurting performance.

Instead, generate IDs **once when the record is created** (or use the database/API ID):

```tsx
function createDraftItem(title: string) {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    category: 'frontend' as const,
    completed: false,
  };
}
```

### Quick Guide to Picking Keys

| Scenario | Recommended `key` | Why |
| --- | --- | --- |
| Database / API records | `item.id` or `item.slug` | Unique and permanent across sorts and filters |
| Client-created items (forms, drafts) | `crypto.randomUUID()` on creation | Stable across re-renders once stored in state |
| Strictly static, unchanging labels | `index` (acceptable fallback) | Never reordered, filtered, added, or removed |
| Generated inside `.map()` | Never | Forces full unmount/remount on every render |

## Conditional Rendering with `&&`

The logical AND operator (`&&`) is ideal when you want to render an element **or nothing at all** based on a boolean condition:

```tsx
interface NoticeBannerProps {
  hasUnread: boolean;
  unreadCount: number;
  message?: string;
}

export function NoticeBanner({ hasUnread, unreadCount, message }: NoticeBannerProps) {
  return (
    <div className="space-y-2">
      {hasUnread && (
        <p className="text-sm font-medium text-blue-700">
          You have {unreadCount} unread updates.
        </p>
      )}

      {Boolean(message) && (
        <p className="text-sm text-slate-600">{message}</p>
      )}
    </div>
  );
}
```

### Avoid the Falsy `0` Bug with `&&`

In JavaScript, `0 && <Banner />` evaluates to `0`, and React **renders the digit `0` directly in the page**. Always turn numeric checks into strict booleans before `&&`:

```tsx
// Bug: prints "0" on screen when errors.length is 0
{errors.length && <ErrorSummary errors={errors} />}

// Safe: evaluates to false (renders nothing) when length is 0
{errors.length > 0 && <ErrorSummary errors={errors} />}

// Also safe: double negation forces a true boolean
{!!errors.length && <ErrorSummary errors={errors} />}
```

Note that `NaN` behaves the same way and prints `"NaN"` in JSX. Comparing numbers explicitly (`count > 0`) is always clearest for the next developer reading your component.

## Conditional Rendering with Ternary Operators (`? :`)

Reach for a ternary expression whenever you want to choose between **two distinct branches** (A or B):

```tsx
interface SaveButtonProps {
  isSaving: boolean;
  onSave: () => void;
}

export function SaveButton({ isSaving, onSave }: SaveButtonProps) {
  return (
    <button
      type="button"
      disabled={isSaving}
      onClick={onSave}
      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {isSaving ? 'Saving changes...' : 'Save changes'}
    </button>
  );
}
```

Ternaries also work cleanly when rendering `null` explicitly for the empty branch—for example, `description ? <p>{description}</p> : null`—which completely avoids any falsy number or string surprise inside JSX.

## Keeping Complex Conditions Readable

Single-level `&&` and ternaries read effortlessly. Nested ternaries stacked three levels deep do not:

```tsx
// Hard to scan
return isLoading ? (
  <Spinner />
) : error ? (
  <ErrorMessage text={error} />
) : items.length === 0 ? (
  <EmptyState />
) : (
  <ItemGrid items={items} />
);
```

When a component has three or more mutually exclusive UI states, prefer **early returns** or a **typed lookup map**:

### Pattern 1: Early Returns

```tsx
interface ResultsPanelProps {
  isLoading: boolean;
  error: string | null;
  items: { id: string; title: string }[];
}

export function ResultsPanel({ isLoading, error, items }: ResultsPanelProps) {
  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading results...</p>;
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (items.length === 0) {
    return <p className="text-sm text-slate-600">No matching results found.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="text-sm font-medium text-slate-900">
          {item.title}
        </li>
      ))}
    </ul>
  );
}
```

### Pattern 2: Typed Lookup Map for Status Variants

```tsx
type DeployStatus = 'queued' | 'building' | 'live' | 'failed';

const STATUS_COPY: Record<DeployStatus, { label: string; className: string }> = {
  queued: { label: 'Queued', className: 'text-slate-600' },
  building: { label: 'Building', className: 'text-blue-700' },
  live: { label: 'Live', className: 'text-emerald-700' },
  failed: { label: 'Failed', className: 'text-red-700' },
};

export function DeployStatusLabel({ status }: { status: DeployStatus }) {
  const entry = STATUS_COPY[status];
  return <span className={`text-xs font-medium ${entry.className}`}>{entry.label}</span>;
}
```

TypeScript guarantees that every member of `DeployStatus` exists inside `STATUS_COPY`, eliminating forgotten branches without a single nested ternary.

## Choosing the Right Pattern at a Glance

- **`.map()` + stable `item.id` key** for transforming any dynamic array into JSX.
- **`&&` with an explicit boolean** (`items.length > 0 && ...`) for optional "show or nothing" blocks.
- **Ternary (`condition ? A : B`)** for switching cleanly between two alternatives.
- **Early returns or lookup maps** whenever three or more states compete for the same slot.

Keeping list keys stable and conditional branches flat makes React components dramatically easier to debug, test, and read months after you write them.
