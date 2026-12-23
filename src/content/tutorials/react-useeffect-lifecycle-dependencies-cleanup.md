---
title: "useEffect Lifecycle, Dependency Arrays, and Cleanup Functions in React"
slug: "react-useeffect-lifecycle-dependencies-cleanup"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "useeffect", "hooks", "timers"]
summary: "Understand how useEffect actually runs after render, master the three dependency array patterns, and prevent memory leaks and stale closures with proper timer and event listener cleanup."
readingTime: "10 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_useeffect_lifecycle_1798009219974.jpg"
---

`useEffect` is the React hook developers reach for most often—and the one most frequently misused. Its job is not to mimic old class lifecycle methods or copy props into state. Its real purpose is **synchronizing your React component with an external system** outside React: timers (`setInterval`, `setTimeout`), browser events (`window.addEventListener`), network requests, `document.title`, or WebSocket subscriptions.

In this guide, you will learn the exact order React runs effects and cleanups, how the dependency array controls re-synchronization, and how to write leak-free timers and event listeners in TypeScript.

## The Real `useEffect` Lifecycle

Instead of memorizing "mount, update, unmount," trace the exact timeline React follows on every render:

1. **Render:** Your component function runs and returns JSX.
2. **Commit & Paint:** React updates the DOM and the browser paints the screen.
3. **Previous Cleanup (if dependencies changed):** React runs the cleanup function returned from the *previous* effect.
4. **Effect Runs:** React runs your new effect callback.
5. **Unmount Cleanup:** When the component leaves the DOM, React runs the final cleanup function.

Notice step 3: cleanup does **not** run only when the component unmounts—it runs before every re-execution of the effect so old timers, listeners, or requests are cleanly torn down before new ones begin.

> In development, React `<StrictMode>` intentionally mounts every component, runs its effect, executes its cleanup, and mounts it a second time. If your effect breaks or duplicates listeners under Strict Mode, it is exposing a missing cleanup function.

## Understanding the Dependency Array

The second argument to `useEffect` tells React which reactive values (props, state, derived variables) the effect reads:

| Dependency Array | When the Effect Runs | Common Use Case |
| --- | --- | --- |
| `useEffect(fn, [])` | Once after initial mount | Global `window` listener or one-time connection |
| `useEffect(fn, [a, b])` | After mount and whenever `a` or `b` changes (`Object.is`) | Syncing `document.title`, debounced search, controlled timer |
| `useEffect(fn)` (omitted) | After **every single** render | Almost never needed—usually a bug or performance trap |

### Never Lie to the Dependency Array

Every variable declared inside the component that your effect reads belongs in the dependency array. Omitting a dependency creates a **stale closure**: the effect stays trapped reading the value from the first render forever.

If adding a dependency causes an unwanted re-run, fix the underlying code (for instance, use a functional state updater `setSeconds((prev) => prev + 1)` instead of reading `seconds` inside the interval) rather than silencing the linter warning.

## Cleanup Example 1: Timers (`setInterval` and `setTimeout`)

### A Leak-Free Stopwatch with `setInterval`

If you start an interval without clearing it, every pause/resume cycle or remount stacks an extra timer running in parallel, causing the counter to jump by 2, 3, or 10 seconds at a time.

```tsx
import { useEffect, useState } from 'react';

export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      // Functional update avoids adding `seconds` as a dependency
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning]);

  function handleReset() {
    setIsRunning(false);
    setSeconds(0);
  }

  return (
    <div className="flex items-center gap-4">
      <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
        {seconds}s
      </span>
      <button
        type="button"
        onClick={() => setIsRunning((prev) => !prev)}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
      >
        {isRunning ? 'Pause' : 'Start'}
      </button>
      <button
        type="button"
        onClick={handleReset}
        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
      >
        Reset
      </button>
    </div>
  );
}
```

Trace what happens when the user clicks **Pause**: `isRunning` changes to `false`, React runs the cleanup (`clearInterval(intervalId)`), then runs the new effect body which hits `if (!isRunning) return;` and exits cleanly.

### Debouncing Input with `setTimeout`

Cleanup makes debouncing search queries remarkably concise. Each new keystroke cancels the previous pending timeout before scheduling a fresh one:

```tsx
import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delayMs]);

  return debounced;
}
```

Only when the user pauses typing for `300ms` does `setDebounced(value)` actually fire.

## Cleanup Example 2: Browser Event Listeners

When attaching listeners to `window` or `document`, always remove the **exact same function reference** inside your cleanup. Passing an anonymous inline arrow function to both `addEventListener` and `removeEventListener` does nothing because two arrow functions are never equal by reference.

### Tracking Viewport Width with `resize`

```tsx
import { useEffect, useState } from 'react';

export function useViewportWidth(): number {
  const [width, setWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    function handleResize() {
      setWidth(window.innerWidth);
    }

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return width;
}
```

### Closing a Modal on `Escape` Key

```tsx
import { useEffect } from 'react';

interface EscapeListenerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function useEscapeKey({ isOpen, onClose }: EscapeListenerProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);
}
```

Notice we guard early with `if (!isOpen) return;` so no global keyboard listener is attached while the modal is closed.

## Three Common `useEffect` Pitfalls to Avoid

1. **Infinite re-render loops:** Calling `setState` unconditionally inside an effect with no dependency array—or depending on a fresh object literal (`const options = { page }`) created inside render—triggers an endless loop. Move primitive values (`page`) into the dependency array instead of whole objects.
2. **Using `useEffect` for derived state:** If you only need to filter an array, format a label, or compute a total from props/state, skip `useEffect` completely and compute it directly during render.
3. **Forgetting cleanup on `fetch` or subscriptions:** Always pair async fetches with `AbortController` and subscriptions with an unsubscribe call inside the returned cleanup function so unmounted components never trigger stale work.

## Quick Checklist Before Writing `useEffect`

- Am I synchronizing with an external system (timer, DOM event, network, storage, document title)? If not, you probably do not need `useEffect`.
- Does every reactive value read inside the effect appear in the dependency array?
- If the effect starts a timer, listener, observer, or request, does it return a cleanup function that tears it down?
- Would the effect still behave cleanly if mounted twice in a row under `<StrictMode>`?

Master these cleanup and dependency rules once, and `useEffect` shifts from a source of mysterious loops into a small, predictable synchronization tool.
