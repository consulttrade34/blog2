---
title: "React Event Handling and useState Fundamentals with TypeScript"
slug: "react-event-handling-usestate-fundamentals"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "events", "usestate", "hooks"]
summary: "Learn how to type React synthetic events (MouseEvent, ChangeEvent, FormEvent) and master useState fundamentals—including functional updates, lazy initialization, and immutable object and array state."
readingTime: "10 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_events_usestate_1798008502169.jpg"
---

Interactivity in React starts with two building blocks: **event handlers** that respond to user actions and **`useState`** to remember changes across renders. Paired with strict TypeScript, these two tools catch typoed DOM properties, mismatched element types, and accidental state mutations right inside your editor.

In this tutorial, you will learn how React's synthetic events work, how to type `React.MouseEvent`, `React.ChangeEvent`, and `React.FormEvent` cleanly, when TypeScript infers types automatically, and how to update primitive, object, and array state safely with `useState`.

## How Event Handling Works in React

React wraps native browser events inside a cross-browser `SyntheticEvent` object so properties like `preventDefault()`, `stopPropagation()`, `target`, and `currentTarget` behave consistently across browsers.

Always pass a **function reference** to event props (`onClick={handleClick}`), never the result of calling it (`onClick={handleClick()}`):

```tsx
export function ActionToolbar() {
  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    console.log('Clicked button:', event.currentTarget.name);
  }

  return (
    <button
      type="button"
      name="save-draft"
      onClick={handleClick}
      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
    >
      Save draft
    </button>
  );
}
```

### Inline Inference vs Extracted Handlers

When you write an inline arrow function (`onChange={(e) => setName(e.target.value)}`), TypeScript automatically infers the exact event type from the element's prop definition. You only need to write explicit annotations when extracting a standalone handler function—and knowing the exact types saves guesswork.

| Event Prop | Element | TypeScript Type |
| --- | --- | --- |
| `onClick` | `<button>` | `React.MouseEvent<HTMLButtonElement>` |
| `onClick` | `<a>` | `React.MouseEvent<HTMLAnchorElement>` |
| `onChange` | `<input>` | `React.ChangeEvent<HTMLInputElement>` |
| `onChange` | `<textarea>` | `React.ChangeEvent<HTMLTextAreaElement>` |
| `onChange` | `<select>` | `React.ChangeEvent<HTMLSelectElement>` |
| `onSubmit` | `<form>` | `React.FormEvent<HTMLFormElement>` |
| `onKeyDown` | `<input>` | `React.KeyboardEvent<HTMLInputElement>` |

## Typing `React.MouseEvent` and `React.ChangeEvent`

Notice the difference between `event.target` and `event.currentTarget`:

- **`event.currentTarget`** is always the element to which the handler is attached—so inside `React.MouseEvent<HTMLButtonElement>`, TypeScript knows `event.currentTarget` is an `HTMLButtonElement` (even if the user clicked an SVG icon nested inside the button).
- **`event.target`** is whichever nested element actually triggered the click, which might be a `<span>` or `<svg>`.

For form inputs (`<input>`, `<select>`, `<textarea>`), `React.ChangeEvent` types `event.target` as the exact form control, giving you safe access to `.value` and `.checked`:

```tsx
import { useState, type ChangeEvent, type MouseEvent } from 'react';

export function ProfilePreferences() {
  const [displayName, setDisplayName] = useState('');
  const [newsletter, setNewsletter] = useState(false);
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>('system');

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setDisplayName(event.target.value);
  }

  function handleCheckboxChange(event: ChangeEvent<HTMLInputElement>) {
    setNewsletter(event.target.checked);
  }

  function handleThemeChange(event: ChangeEvent<HTMLSelectElement>) {
    setTheme(event.target.value as 'system' | 'light' | 'dark');
  }

  function handleReset(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDisplayName('');
    setNewsletter(false);
    setTheme('system');
  }

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={displayName}
        onChange={handleNameChange}
        placeholder="Display name"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={newsletter}
          onChange={handleCheckboxChange}
        />
        Subscribe to weekly notes
      </label>

      <select
        value={theme}
        onChange={handleThemeChange}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>

      <button
        type="button"
        onClick={handleReset}
        className="block rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700"
      >
        Reset
      </button>
    </div>
  );
}
```

You can also pass extra custom arguments into a handler by wrapping it in a tiny arrow function:

```tsx
<button type="button" onClick={(event) => handleRemove(item.id, event)}>
  Remove
</button>
```

## `useState` Fundamentals

Calling `useState(initialValue)` returns a tuple: the current state value and a setter function that schedules a re-render with the next value.

### Type Inference vs Explicit Generics

When the initial value already represents the full type, omit the generic parameter—TypeScript infers it automatically:

```tsx
const [count, setCount] = useState(0);          // inferred as number
const [query, setQuery] = useState('');         // inferred as string
const [isOpen, setIsOpen] = useState(false);    // inferred as boolean
```

Add an explicit generic when state starts empty (`null`) or holds a union type or array:

```tsx
interface User {
  id: string;
  name: string;
}

const [user, setUser] = useState<User | null>(null);
const [tags, setTags] = useState<string[]>([]);
const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
```

### Use Functional Updates When Next State Depends on Previous State

React **batches** multiple state updates triggered inside the same event handler. Calling `setCount(count + 1)` three times in a row reads the same stale `count` snapshot from the current render and only adds `1`.

Passing an updater function (`(prev) => prev + 1`) tells React to apply each update against the latest queued state:

```tsx
import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  function handleIncrementByThree() {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  }

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-lg font-semibold tabular-nums">{count}</span>
      <button
        type="button"
        onClick={handleIncrementByThree}
        className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
      >
        +3
      </button>
    </div>
  );
}
```

### Lazy Initialization for Expensive Defaults

If your initial state reads `localStorage`, parses JSON, or runs a calculation, pass a function instead of calling it directly. React executes that initializer **only once** on mount instead of re-running it on every re-render:

```tsx
// Runs on every render (even though React ignores the result after mount)
const [draft, setDraft] = useState(localStorage.getItem('draft') ?? '');

// Runs only once on initial mount
const [draftLazy, setDraftLazy] = useState(() => {
  return localStorage.getItem('draft') ?? '';
});
```

## Updating Objects and Arrays Immutably

React compares state by **reference** (`Object.is`). Mutating an existing object or pushing directly onto an array keeps the same reference, so React skips the re-render completely.

Always create a new copy using spread syntax, `.map()`, or `.filter()`:

```tsx
interface Note {
  id: string;
  text: string;
  pinned: boolean;
}

// Adding an item (never use notes.push(...))
setNotes((prev) => [{ id: crypto.randomUUID(), text, pinned: false }, ...prev]);

// Updating one item inside an array
setNotes((prev) =>
  prev.map((note) =>
    note.id === targetId ? { ...note, pinned: !note.pinned } : note
  )
);

// Removing an item
setNotes((prev) => prev.filter((note) => note.id !== targetId));
```

Updating a single property on an object state value follows the exact same rule:

```tsx
setForm((prev) => ({
  ...prev,
  [name]: value,
}));
```

## Putting It Together: Typed Quick-Add Form

Here is a compact, realistic component combining `FormEvent`, `ChangeEvent`, `MouseEvent`, functional updates, and immutable array state:

```tsx
import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react';

interface TodoItem {
  id: string;
  label: string;
}

export function QuickTodoList() {
  const [input, setInput] = useState('');
  const [items, setItems] = useState<TodoItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    setInput(event.target.value);
    if (error) setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Enter a task before adding.');
      return;
    }

    setItems((prev) => [{ id: crypto.randomUUID(), label: trimmed }, ...prev]);
    setInput('');
  }

  function handleDelete(id: string, event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="Add a task..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Add
        </button>
      </form>

      {error ? (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      <ul className="divide-y divide-slate-200">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="text-slate-900">{item.label}</span>
            <button
              type="button"
              onClick={(event) => handleDelete(item.id, event)}
              className="text-xs font-medium text-slate-500 hover:text-red-700"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## Quick Checklist Before You Move On

- **Pass functions, not invocations:** `onClick={handleSave}`, never `onClick={handleSave()}`.
- **Remember state is asynchronous:** logging `count` immediately after `setCount(count + 1)` prints the *previous* render's value.
- **Derive values instead of duplicating state:** if `fullName` can be computed from `firstName` and `lastName`, calculate it directly during render rather than creating a third `useState`.
- **Keep updates immutable:** replace arrays and objects with new references so React reliably detects every change.
