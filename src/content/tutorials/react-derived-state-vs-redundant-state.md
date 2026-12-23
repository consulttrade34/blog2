---
title: "Derived State vs. Redundant State in React"
slug: "react-derived-state-vs-redundant-state"
date: "2026-12-22"
updatedDate: "2026-12-22"
category: "React"
tags: ["react", "typescript", "state", "performance", "useeffect"]
summary: "Stop syncing filtered lists and totals with useEffect. Learn how to identify redundant state, compute values cleanly during render, store IDs instead of duplicate objects, and know when useMemo actually helps."
readingTime: "8 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_react_derived_state_1798009114544.jpg"
---

One of the most common habits that makes React components harder to debug is storing **calculated values** inside `useState`—like `filteredItems`, `totalPrice`, `itemCount`, or `selectedUser`—and then writing `useEffect` hooks to keep them up to date whenever another variable changes.

That extra state is called **redundant state**. Whenever a value can be calculated directly from existing props or state, computing it **during render** makes your component faster, shorter, and immune to out-of-sync bugs.

## Why Redundant State Causes Bugs

Every time you mirror one state variable inside another using `useEffect`, React has to perform **two render passes**:

1. First render runs with the new `query` or `cart`, while `filteredItems` or `total` still holds the **stale** previous value.
2. React paints that inconsistent frame, runs the `useEffect`, calls `setFilteredItems(...)`, and triggers a **second render** immediately afterward.

Across a growing component tree, cascading effects quickly create flickering counts, missed edge cases, and subtle infinite loops.

## Example 1: Filtered Lists During Render

Here is the classic redundant-state pattern you often see in beginner tutorials:

```tsx
// Avoid: duplicates filtered items in state and forces an extra render pass
function CatalogWithRedundantState({ items }: { items: Product[] }) {
  const [query, setQuery] = useState('');
  const [filteredItems, setFilteredItems] = useState<Product[]>(items);

  useEffect(() => {
    const normalized = query.trim().toLowerCase();
    setFilteredItems(
      items.filter((item) => item.name.toLowerCase().includes(normalized))
    );
  }, [items, query]);

  return (/* ... */);
}
```

Now remove both `filteredItems` and `useEffect`, computing the filtered array right inside the render body:

```tsx
import { useState } from 'react';

interface Product {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
}

export function ProductCatalog({ items }: { items: Product[] }) {
  const [query, setQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const normalized = query.trim().toLowerCase();
  const visibleItems = items.filter((item) => {
    if (onlyInStock && !item.inStock) return false;
    return !normalized || item.name.toLowerCase().includes(normalized);
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products..."
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(event) => setOnlyInStock(event.target.checked)}
          />
          In stock only
        </label>
      </div>

      <p className="text-xs text-slate-500 tabular-nums">
        Showing {visibleItems.length} of {items.length} products
      </p>

      <ul className="divide-y divide-slate-200 border-t border-slate-200">
        {visibleItems.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-3 text-sm">
            <span className="font-medium text-slate-900">{item.name}</span>
            <span className="font-mono text-slate-600 tabular-nums">
              ${item.price.toFixed(2)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Single render pass, zero stale flashes, and half the code.

## Example 2: Computing Totals and Counts

Shopping carts, budgets, and invoice builders are another prime target for redundant state. You never need separate `subtotal`, `tax`, `total`, or `itemCount` state slots when the `cart` array already holds every line item:

```tsx
interface CartItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

const TAX_RATE = 0.08;

export function CartSummary({ items }: { items: CartItem[] }) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  return (
    <dl className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm tabular-nums">
      <div className="flex justify-between">
        <dt className="text-slate-600">Items</dt>
        <dd className="font-medium text-slate-900">{itemCount}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-slate-600">Subtotal</dt>
        <dd className="font-medium text-slate-900">${subtotal.toFixed(2)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-slate-600">Estimated tax</dt>
        <dd className="font-medium text-slate-900">${tax.toFixed(2)}</dd>
      </div>
      <div className="flex justify-between border-t border-slate-200 pt-2">
        <dt className="font-semibold text-slate-900">Total</dt>
        <dd className="font-semibold text-slate-900">${total.toFixed(2)}</dd>
      </div>
    </dl>
  );
}
```

Whenever a quantity changes, a discount is applied, or an item is removed from `items`, every number stays mathematically guaranteed to agree.

## Example 3: Store `selectedId`, Not `selectedItem`

Copying an entire object from a list into a second state variable creates a subtle bug: if the underlying array later updates (for example, the user renames an item or a fresh API response arrives), the copied `selectedItem` still displays the old snapshot.

Store only the identifier and derive the matching record:

```tsx
interface Member {
  id: string;
  name: string;
  role: string;
}

export function TeamDirectory({ members }: { members: Member[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Always reflects the latest version of that member in `members`
  const selectedMember =
    members.find((member) => member.id === selectedId) ?? null;

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <ul className="space-y-1.5">
        {members.map((member) => (
          <li key={member.id}>
            <button
              type="button"
              onClick={() => setSelectedId(member.id)}
              className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                member.id === selectedId
                  ? 'bg-slate-900 font-medium text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {member.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm">
        {selectedMember ? (
          <>
            <h3 className="font-semibold text-slate-900">{selectedMember.name}</h3>
            <p className="mt-1 text-slate-600">{selectedMember.role}</p>
          </>
        ) : (
          <p className="text-slate-500">Select a team member to inspect details.</p>
        )}
      </div>
    </div>
  );
}
```

If a member is deleted from `members`, `selectedMember` automatically becomes `null` without needing a single cleanup `useEffect`.

## When Should You Add `useMemo`?

Filtering or summing a few dozen or even a few hundred items in plain JavaScript takes less than **0.1 milliseconds**—wrapping every derived variable in `useMemo` adds dependency arrays and noise without making the app noticeably faster.

Reach for `useMemo` only when:

1. You are filtering, sorting, or transforming a **large dataset** (thousands of items) or running an genuinely expensive calculation.
2. You need **referential stability** because the derived array/object is passed into a `React.memo` child or listed inside a `useEffect` dependency array.

```tsx
const sortedItems = useMemo(() => {
  return [...visibleItems].sort((a, b) => a.price - b.price);
}, [visibleItems]);
```

## Quick Decision Guide: State or Derived?

| Value | Where It Belongs | Why |
| --- | --- | --- |
| Search query typed by user | `useState` | Cannot be computed from anything else |
| Filtered array matching query | Derived during render | Completely determined by `items` + `query` |
| Cart line items array | `useState` | Changed directly by add/remove actions |
| Subtotal, tax, total, count | Derived during render | Math over `cart` items |
| Selected item's `id` | `useState` | User's current selection pointer |
| Full `selectedItem` object | Derived via `.find()` | Avoids stale snapshots when `items` updates |

Before adding any new `useState` variable, pause for two seconds and ask: *"Can I compute this from props or state I already have?"* If the answer is yes, skip `useState` and derive it directly during render.
