---
title: "Lifting State Up and Passing Callback Props in React"
slug: "react-lifting-state-up-callback-props"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "state", "props", "architecture"]
summary: "Learn how one-way data flow works in React, when to lift shared state into the closest common parent, how to type clean semantic callback props, and when to reach for composition or Context instead."
readingTime: "9 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_lifting_state_1798008762879.jpg"
---

When two sibling components need to stay in sync—say, a search input and a filtered results list, or an accordion where opening one panel closes the others—beginners often reach for duplicate `useState` calls or awkward `useEffect` synchronization chains.

In React, the idiomatic solution is **lifting state up**: moving the shared piece of state into the closest common parent component, passing the current value **down** as props, and passing callback functions **down** so children can request changes **up**.

## Understanding One-Way Data Flow

React enforces unidirectional data flow:

1. **State flows down** from parent to child via regular props (`query`, `selectedId`, `isOpen`).
2. **Events flow up** when a child invokes a callback prop passed by the parent (`onQueryChange('hooks')`, `onToggle(id)`).

Because every piece of shared state has exactly **one source of truth**, two sibling components can never drift out of sync with conflicting copies of the same value.

## A Concrete Problem: Two Siblings That Need to Share State

Imagine building a searchable tutorial directory composed of three sibling components:

- `SearchToolbar` — renders a text input and a category selector.
- `FilterSummary` — displays how many items match and a "Clear filters" button.
- `TutorialGrid` — renders the matching cards.

If `SearchToolbar` owned `query` and `category` privately, neither `FilterSummary` nor `TutorialGrid` could read or reset them. Lifting both values into their shared parent (`TutorialDirectory`) gives all three components instant, synchronized access.

## Step-by-Step: Lifting State Into the Common Parent

First, design clean, **controlled child components**. Notice how each child receives only the data it needs to display and semantic callbacks describing *what happened*—never raw state setters.

```tsx
// src/components/SearchToolbar.tsx
import type { ChangeEvent } from 'react';

interface SearchToolbarProps {
  query: string;
  category: string;
  categories: string[];
  onQueryChange: (nextQuery: string) => void;
  onCategoryChange: (nextCategory: string) => void;
}

export function SearchToolbar({
  query,
  category,
  categories,
  onQueryChange,
  onCategoryChange,
}: SearchToolbarProps) {
  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    onQueryChange(event.target.value);
  }

  function handleSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    onCategoryChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <input
        type="search"
        value={query}
        onChange={handleInputChange}
        placeholder="Filter tutorials..."
        aria-label="Filter tutorials"
        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
      />
      <select
        value={category}
        onChange={handleSelectChange}
        aria-label="Category"
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
      >
        {categories.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}
```

Next, create the sibling summary bar that reads the derived match count and triggers a reset callback:

```tsx
// src/components/FilterSummary.tsx
interface FilterSummaryProps {
  count: number;
  hasActiveFilters: boolean;
  onReset: () => void;
}

export function FilterSummary({
  count,
  hasActiveFilters,
  onReset,
}: FilterSummaryProps) {
  return (
    <div className="flex items-center justify-between text-xs text-slate-600">
      <span className="tabular-nums">
        {count} {count === 1 ? 'result' : 'results'}
      </span>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onReset}
          className="font-medium text-blue-700 hover:underline"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
```

Now wire both children—and the derived `matches` array—inside the closest common parent:

```tsx
// src/components/TutorialDirectory.tsx
import { useMemo, useState } from 'react';
import { SearchToolbar } from './SearchToolbar';
import { FilterSummary } from './FilterSummary';

export interface DirectoryItem {
  id: string;
  title: string;
  category: string;
}

const CATEGORIES = ['All', 'React', 'TypeScript', 'Web Development'];

export function TutorialDirectory({ items }: { items: DirectoryItem[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesQuery =
        !normalized || item.title.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [items, query, category]);

  function handleResetFilters() {
    setQuery('');
    setCategory('All');
  }

  const hasActiveFilters = query.trim().length > 0 || category !== 'All';

  return (
    <section className="space-y-4">
      <SearchToolbar
        query={query}
        category={category}
        categories={CATEGORIES}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
      />

      <FilterSummary
        count={matches.length}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
      />

      <ul className="divide-y divide-slate-200 border-t border-slate-200">
        {matches.map((item) => (
          <li key={item.id} className="py-3 text-sm font-medium text-slate-900">
            {item.title}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Notice we did **not** put `matches` or `hasActiveFilters` into `useState`. Both are computed directly from `items`, `query`, and `category`—keeping the lifted state minimal and impossible to desynchronize.

## Designing Clean Callback Props in TypeScript

How you name and type callback props shapes how easy a component is to reuse across your codebase:

### Prefer Domain Actions Over Raw `setState` Types

Avoid coupling child components directly to React's `Dispatch<SetStateAction<T>>` unless you are building a tiny internal wrapper:

```tsx
// Rigid: forces every parent to back this prop with useState
interface RigidProps {
  setQuery: React.Dispatch<React.SetStateAction<string>>;
}

// Flexible: works with useState, useReducer, URL searchParams, or tests
interface CleanProps {
  onQueryChange: (nextQuery: string) => void;
}
```

With `onQueryChange: (nextQuery: string) => void`, you can later migrate `TutorialDirectory` from `useState` to `useSearchParams()` or `useReducer` without changing a single line inside `SearchToolbar`.

### Naming Convention: `on*` Props, `handle*` Functions

Follow React's standard convention so intent reads immediately:

- **Props passed into a child** start with **`on`**: `onSave`, `onDelete`, `onCategoryChange`.
- **Event handler functions inside a component** start with **`handle`**: `handleSave`, `handleDelete`, `handleResetFilters`.

### Passing IDs Safely from Child Lists

When rendering a list of rows, pass the callback down and bind the item's identifier cleanly:

```tsx
interface RowProps {
  id: string;
  title: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function SelectableRow({ id, title, isSelected, onSelect }: RowProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={isSelected}
      className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm ${
        isSelected
          ? 'border-blue-700 bg-blue-50/50 font-semibold text-blue-900'
          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
      }`}
    >
      <span>{title}</span>
    </button>
  );
}
```

Notice that `SelectableRow` does not own an `isOpen` or `isSelected` boolean. The parent stores a single `selectedId: string | null`, guaranteeing only one row can be selected at a time with zero cleanup effects.

## Controlled vs Uncontrolled Components

When deciding whether to lift a piece of state out of a child component, compare both modes:

| Aspect | Controlled (State Lifted) | Uncontrolled (Local State) |
| --- | --- | --- |
| Source of truth | Parent component | Child component itself |
| Coordination with siblings | Direct via shared props | Requires callbacks or refs |
| Resetting from parent | Simple (`setQuery('')`) | Awkward (key resets or refs) |
| Best for | Search bars, coordinated panels, validated forms | Hover tooltips, standalone toggles |

Avoid lifting *every* state variable straight to `App.tsx`. Only lift state as high as the **lowest common ancestor** that actually needs it—for example, keep a dropdown menu's hover highlight inside the dropdown itself so typing elsewhere never causes unnecessary churn.

## Avoiding Prop Drilling Without Over-Engineering

Passing props through one or two intermediate layers is completely fine and keeps data flow explicit. When you find yourself forwarding the same callback untouched through four or five nested layers, switch to one of two cleaner tools:

1. **Component composition (`children`).** Render the leaf component directly inside the parent that holds the state and slot it inside layout shells via `children`, skipping middle layers completely.
2. **React Context (`createContext`).** Reach for Context when genuinely app-wide values (authenticated user, locale, theme) must be read across distant subtrees.

## Quick Decision Checklist

- Do two siblings need to read or update the same value? **Lift it to their closest shared parent.**
- Can the value be computed from existing state or props? **Derive it during render—do not duplicate it in `useState`.**
- Are you passing `Dispatch<SetStateAction<T>>`? **Replace it with a plain callback like `onChange: (value: T) => void`.**
- Is a middle component forwarding props it never uses? **Try passing `children` before creating a new Context provider.**
