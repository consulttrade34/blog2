---
title: "Using useRef in React for DOM Focus and Mutable Values"
slug: "react-useref-dom-focus-mutable-values"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "useref", "hooks", "accessibility"]
summary: "Master useRef in React and TypeScript—managing input focus, smooth scrolling, React 19 ref props, and storing timer IDs or previous values that persist across renders without triggering re-renders."
readingTime: "9 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_useref_1798010432142.jpg"
---

Most of the time in React, changing a value should update the screen—that is what `useState` is built for. Occasionally, though, a component needs to **remember something silently between renders** without causing a re-render, or reach out directly to a real browser DOM element to focus an input, measure its height, or scroll it into view.

That is exactly what **`useRef`** provides: a tiny, persistent box (`{ current: initialValue }`) that survives every re-render while leaving React's rendering schedule completely untouched.

## `useRef` vs `useState` at a Glance

Before reaching for a ref, compare the two hooks side by side:

| Trait | `useState` | `useRef` |
| --- | --- | --- |
| Persists across re-renders | Yes | Yes |
| Updating triggers a re-render | **Yes** | **No** |
| How you update it | Setter function (`setCount(1)`) | Direct assignment (`ref.current = 1`) |
| Safe to read in JSX output | Yes | **No** (UI stays stale) |
| Typical use cases | Visible UI values, filters, form inputs | DOM nodes, timer IDs, previous values |

If the user should *see* the change on screen immediately, use `useState`. If the value exists solely for imperative logic behind the scenes, use `useRef`.

## Part 1: DOM Focus Management with `useRef`

To access a real HTML element in TypeScript, pass the matching DOM element type as a generic and initialize the ref with `null`. React fills `ref.current` automatically after committing the DOM node and resets it back to `null` when the element unmounts.

### Focusing a Search Input with a Keyboard Shortcut

Pressing `/` to jump straight into a search bar is a classic developer-friendly touch:

```tsx
import { useEffect, useRef, useState } from 'react';

export function SearchBarWithShortcut() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTypingElsewhere =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === '/' && !isTypingElsewhere) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Press / to search..."
        aria-label="Search tutorials"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
      />
      <button
        type="button"
        onClick={() => {
          setQuery('');
          inputRef.current?.focus();
        }}
        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
      >
        Clear
      </button>
    </div>
  );
}
```

Notice the optional chaining (`inputRef.current?.focus()`). Always check for `null` before calling DOM methods so TypeScript stays happy and handlers never crash if a node is conditionally unmounted.

### Focusing the First Invalid Form Field

Good form UX saves keyboard users from hunting for validation errors. If the email field fails validation on submit, jump focus directly to it:

```tsx
import { useRef, useState, type FormEvent } from 'react';

export function EmailInviteForm() {
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      emailRef.current?.focus();
      return;
    }

    setError(null);
    setEmail('');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <label htmlFor="invite-email" className="block text-sm font-medium text-slate-900">
        Teammate email
      </label>
      <div className="flex gap-2">
        <input
          ref={emailRef}
          id="invite-email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error)}
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Send invite
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}
```

### Smooth Scrolling to a Section

Refs work identically for scrolling and measuring elements:

```tsx
const sectionRef = useRef<HTMLElement>(null);

function scrollToComments() {
  sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
```

### Passing `ref` Into Custom Components (React 19)

In **React 19**, function components accept `ref` directly as a regular prop—no `forwardRef` wrapper needed:

```tsx
import type { ComponentPropsWithRef } from 'react';

interface TextInputProps extends ComponentPropsWithRef<'input'> {
  label: string;
}

export function TextInput({ label, id, ...props }: TextInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-900">
        {label}
      </label>
      <input
        id={id}
        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        {...props}
      />
    </div>
  );
}
```

(If you maintain an older React 18 codebase, wrap the component with `forwardRef<HTMLInputElement, TextInputProps>((props, ref) => ...)` instead.)

## Part 2: Mutable Values Without Re-Renders

Why not store a mutable timer ID in a plain `let timerId` variable inside your component? Because **every re-render re-executes the function body**, resetting local variables back to `undefined`!

A ref survives across every render cycle without causing extra renders when updated.

### Storing a Timer ID for Immediate Cancellation

Here is a toast/status banner where clicking "Save" repeatedly resets a 2-second confirmation timer cleanly without stacking overlapping timeouts:

```tsx
import { useEffect, useRef, useState } from 'react';

export function SaveWithConfirmation() {
  const [savedNotice, setSavedNotice] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function handleSave() {
    setSavedNotice(true);

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setSavedNotice(false);
      timeoutRef.current = null;
    }, 2000);
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={handleSave}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
      >
        Save changes
      </button>
      {savedNotice ? (
        <span role="status" className="text-xs font-medium text-emerald-700">
          Saved
        </span>
      ) : null}
    </div>
  );
}
```

Notice we also clear `timeoutRef.current` inside a `useEffect` unmount cleanup so navigating away before the 2 seconds finish never fires a stale timer.

### Tracking the Previous Value of a Prop or State

Another classic use case is knowing what a value was on the **previous** render—for instance, to tell whether a metric went up or down:

```tsx
import { useEffect, useRef } from 'react';

export function usePrevious<T>(value: T): T | undefined {
  const previousRef = useRef<T | undefined>(undefined);

  useEffect(() => {
    previousRef.current = value;
  }, [value]);

  return previousRef.current;
}
```

Because `useEffect` runs **after** render, `return previousRef.current` returns the old value during the current render pass, and then silently updates the box for next time.

> Note: In React 19 TypeScript types (`@types/react` 19+), `useRef<T>()` requires an explicit initial argument. Always pass `useRef<T | undefined>(undefined)` or `useRef<number | null>(null)`.

## Rules and Pitfalls to Remember

- **Do not read or mutate `ref.current` inside render JSX:** Treat refs as side-effect/handler storage. Reading or writing `ref.current` during render makes behavior unpredictable under React's concurrent rendering.
- **Avoid overriding React's DOM updates:** Limit DOM refs to non-destructive imperative actions (`focus`, `blur`, `select`, `scrollIntoView`, `getBoundingClientRect`, video/audio playback). Do not manually inject HTML or delete nodes React owns.
- **Keep `useState` for anything visual:** If hiding a button, displaying a counter, or toggling an error depends on a value, put it in `useState`—never a ref.
