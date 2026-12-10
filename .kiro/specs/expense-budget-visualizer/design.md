# Design Document

## Overview

The Expense & Budget Visualizer is a fully client-side, single-page web
application delivered as three files: `index.html`, `css/style.css`, and
`js/app.js`. No build step, bundler, or server is involved. Chart.js is loaded
from a CDN `<script>` tag. All state lives in a JavaScript array that is
synchronised to `localStorage` on every mutation. The UI re-renders
synchronously after each mutation so the user always sees consistent data.

### Key Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| State model | In-memory array, serialised to `localStorage` | Simple to reason about; no derived caches needed at this scale |
| Rendering | Full re-render of list + chart on every mutation | Avoids stale-state bugs; imperceptible at the expected data size |
| Chart library | Chart.js 4.x via CDN | Lightweight, well-documented, supports pie charts out of the box |
| IDs | `crypto.randomUUID()` (falls back to `Date.now() + Math.random()`) | Collision-free delete keys without a dependency |
| Currency format | `Intl.NumberFormat` with `style: 'currency'` | Locale-aware, zero extra code |
| Validation | Synchronous, inline error message below the form | Immediate feedback without alert dialogs |

---

## Architecture

The app has no routing and no component framework. It follows a simple
**mutate → persist → render** cycle:

```mermaid
flowchart TD
    A[User Action] --> B[Mutate State Array]
    B --> C[Persist to localStorage]
    C --> D[renderAll]
    D --> D1[renderBalance]
    D --> D2[renderList]
    D --> D3[renderChart]
```

On page load a single `init()` call hydrates state from `localStorage` and
calls `renderAll()` before any user interaction is possible.

---

## File Structure

```
index.html          ← single HTML page, loads CSS + Chart.js CDN + app.js
css/
  style.css         ← all styling (responsive, mobile-first)
js/
  app.js            ← all application logic
```

---

## Components and Interfaces

### index.html

Provides the static skeleton. JavaScript identifies every dynamic element by
`id`. No inline scripts or styles.

Key element IDs:

| ID | Element | Purpose |
|---|---|---|
| `balance-amount` | `<span>` | Displays the formatted Total Balance |
| `transaction-form` | `<form>` | The Input Form |
| `input-name` | `<input type="text">` | Item name field |
| `input-amount` | `<input type="number">` | Amount field |
| `input-category` | `<select>` | Category dropdown |
| `form-error` | `<p>` | Inline validation error message |
| `transaction-list` | `<ul>` | Scrollable Transaction List |
| `empty-state` | `<li>` | Empty-state message (shown/hidden by JS) |
| `spending-chart` | `<canvas>` | Chart.js render target |

### css/style.css

Mobile-first stylesheet. Breakpoints:

- Base (320 px +): single-column stacked layout.
- `@media (min-width: 640px)`: form fields displayed in a row; chart and list
  displayed side-by-side.

Visual tokens (CSS custom properties defined on `:root`):

| Variable | Value | Use |
|---|---|---|
| `--color-primary` | `#6C63FF` | Accent, buttons, chart Food segment |
| `--color-food` | `#6C63FF` | Pie segment — Food |
| `--color-transport` | `#FF6584` | Pie segment — Transport |
| `--color-fun` | `#43C6AC` | Pie segment — Fun |
| `--color-bg` | `#F7F8FC` | Page background |
| `--color-surface` | `#FFFFFF` | Card/panel background |
| `--color-text` | `#2D2D2D` | Body text |
| `--color-error` | `#E53935` | Validation error text |
| `--radius` | `12px` | Shared border radius |
| `--shadow` | `0 2px 12px rgba(0,0,0,.08)` | Card shadow |

### js/app.js

Single IIFE (immediately-invoked function expression) to avoid polluting the
global scope. Internal structure:

```
app.js
├── CONSTANTS
│   ├── STORAGE_KEY        // localStorage key string
│   └── CATEGORIES         // ['Food', 'Transport', 'Fun']
├── STATE
│   └── transactions[]     // array of Transaction objects
├── PERSISTENCE
│   ├── loadTransactions()
│   └── saveTransactions()
├── MUTATION
│   ├── addTransaction(name, amount, category)
│   └── deleteTransaction(id)
├── RENDER
│   ├── renderAll()
│   ├── renderBalance()
│   ├── renderList()
│   └── renderChart()
├── VALIDATION
│   └── validateForm(name, amount, category) → { valid, message }
├── CHART
│   └── chartInstance         // Chart.js instance (module-level ref)
└── INIT
    └── init()               // called on DOMContentLoaded
```

---

## Data Models

### Transaction object

```js
{
  id:       string,   // crypto.randomUUID() or fallback
  name:     string,   // item name, trimmed, non-empty
  amount:   number,   // positive float, stored as-is
  category: string,   // one of 'Food' | 'Transport' | 'Fun'
  createdAt: number   // Date.now() — preserved for future sort
}
```

### localStorage schema

One key (`expense-visualizer-v1`) holds a JSON-serialised array of Transaction
objects. The key includes a version suffix so a future schema change can migrate
cleanly without corrupting existing data.

```js
// Example stored value
[
  { "id": "abc123", "name": "Coffee", "amount": 3.50,
    "category": "Food", "createdAt": 1700000000000 },
  { "id": "def456", "name": "Bus fare", "amount": 1.75,
    "category": "Transport", "createdAt": 1700000060000 }
]
```

---

## Detailed Logic

### addTransaction(name, amount, category)

1. Create a new Transaction object with a fresh `id` and `createdAt`.
2. Push to `transactions[]`.
3. Call `saveTransactions()`.
4. Call `renderAll()`.

### deleteTransaction(id)

1. Filter `transactions[]` to remove the entry with the matching `id`.
2. Call `saveTransactions()`.
3. Call `renderAll()`.

### renderBalance()

```
total = sum of transaction.amount for all transactions
display = Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(total)
document.getElementById('balance-amount').textContent = display
```

### renderList()

1. Clear `#transaction-list` innerHTML.
2. If `transactions` is empty, inject the empty-state `<li>` and return.
3. For each transaction (in insertion order), create a `<li>` with:
   - A category colour badge
   - Item name and amount text
   - A `<button data-id="…">` delete button
4. Attach a single delegated `click` listener on `#transaction-list` that reads
   `event.target.closest('[data-id]')` and calls `deleteTransaction(id)`.

### renderChart()

1. Compute per-category totals from `transactions[]`.
2. Filter out categories with a total of 0.
3. If a `chartInstance` already exists, call `chartInstance.destroy()` before
   creating a new one — this prevents Chart.js canvas memory leaks.
4. Create a new `Chart` on `#spending-chart` of type `'pie'` with the filtered
   labels, data, and the category colour constants.
5. Store the instance in `chartInstance`.

### validateForm(name, amount, category)

Returns `{ valid: false, message: '…' }` when:
- `name.trim()` is empty → "Item name is required."
- `amount` is not a finite number, is `NaN`, or is `≤ 0` → "Enter a positive amount."
- `category` is not one of the three valid values → "Select a category."

Returns `{ valid: true }` otherwise.

### Form submit handler

```
1. Prevent default form submission.
2. Read and trim field values.
3. Call validateForm(); if invalid, show #form-error message and return.
4. Clear #form-error.
5. Call addTransaction(name, +amount, category).
6. Reset form fields.
7. Focus #input-name.
```

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (private browsing, quota exceeded) | Wrap `saveTransactions` in `try/catch`; log a console warning; app continues with in-memory state for the session. |
| Corrupted `localStorage` JSON | `loadTransactions` wraps `JSON.parse` in `try/catch`; falls back to `[]` and clears the bad key. |
| Chart.js CDN fails to load | `renderChart` guards with `typeof Chart !== 'undefined'`; if absent, renders a plain text fallback inside `#spending-chart`'s parent. |
| `crypto.randomUUID` absent | Fallback: `String(Date.now()) + '-' + Math.random().toString(36).slice(2)`. |

---

## Correctness Properties

The app is simple CRUD with DOM mutations and Local Storage I/O. Generative
property-based testing is not warranted at this scale and conflicts with
NFR-1 (no test setup required). The one meaningful invariant is captured below
as an example-based check performed during manual testing.

### Property 1: Balance Equals Sum of Transaction Amounts

For any sequence of add and delete operations, the displayed Total Balance must
equal the arithmetic sum of the `amount` fields of all currently stored
Transactions.

**Validates: Requirements 3.1, 3.2, 3.3**

This is verified manually: add N transactions with known amounts, confirm the
displayed balance equals their sum; delete one, confirm the balance decreases
by that amount; delete all, confirm balance shows $0.00.

---

## Testing Strategy

This project has no automated test setup (NFR-1). Testing is performed manually
in the browser:

| Area | Manual check |
|---|---|
| Input Form validation | Submit with each field empty; submit with amount = 0 and amount = −1; verify error message appears and no transaction is added. |
| Happy-path add | Fill all fields, submit; verify list entry, balance, and chart all update. |
| Delete | Click delete on an entry; verify it disappears and balance/chart update. |
| Persistence | Add entries, reload the page; verify entries reappear. |
| Empty state | Delete all entries; verify empty-state message shows and balance shows $0.00. |
| Responsive layout | Open DevTools device toolbar at 320 px, 375 px, 768 px, 1280 px; verify no horizontal overflow. |
| CDN fallback | Block Chart.js in DevTools Network tab; verify graceful fallback text renders. |

---

## UI Layout Diagram

```
┌──────────────────────────────────────────┐
│           💰 Expense Tracker             │  ← page header
├──────────────────────────────────────────┤
│  Total Spent                             │
│  ┌────────────────────────────────────┐  │
│  │          $  124.75                 │  │  ← balance card
│  └────────────────────────────────────┘  │
├──────────────────────────────────────────┤
│  Add Transaction                         │
│  ┌──────────┐ ┌────────┐ ┌──────────┐   │
│  │ Item Name│ │ Amount │ │ Category │   │  ← input form (row on ≥640px)
│  └──────────┘ └────────┘ └──────────┘   │
│  [ Add Transaction  ▶ ]                  │
│  ⚠ validation error (hidden by default) │
├─────────────────────┬────────────────────┤
│  Transactions       │  Spending Chart    │
│  ┌────────────────┐ │  ┌──────────────┐ │
│  │ 🟣 Coffee $3.50│ │  │   Pie Chart  │ │  ← side-by-side on ≥640px
│  │ 🔴 Bus  $1.75  │ │  │              │ │
│  │  ⋮             │ │  └──────────────┘ │
│  └────────────────┘ │                   │
└─────────────────────┴────────────────────┘
```

---

---

## New Features — Monthly Summary, Spending Limit, Dark/Light Mode

### Additional HTML elements

| ID | Element | Purpose |
|---|---|---|
| `monthly-summary` | `<section>` | Container for the Monthly Summary View |
| `summary-list` | `<ul>` | Rows of month-label + total pairs |
| `summary-empty` | `<li>` | Empty-state message for the summary |
| `limit-form` | `<form>` | Form for setting/clearing the spending limit |
| `input-limit` | `<input type="number">` | Numeric budget cap field |
| `theme-toggle` | `<button>` | Dark/light mode toggle in the header |

### Additional CSS custom properties (dark-mode palette)

Added to `:root` for light mode defaults; overridden in `[data-theme="dark"]`:

| Variable | Light value | Dark value |
|---|---|---|
| `--color-bg` | `#F7F8FC` | `#1A1A2E` |
| `--color-surface` | `#FFFFFF` | `#16213E` |
| `--color-text` | `#2D2D2D` | `#E0E0E0` |
| `--color-border` | `#E0E0E0` | `#2A2A4A` |
| `--color-warning` | `#FF9800` | `#FFB74D` |

Theme is applied via a `data-theme` attribute on `<html>`. Toggling sets
`document.documentElement.setAttribute('data-theme', 'dark'|'light')`.

### Additional localStorage keys

| Key | Type | Purpose |
|---|---|---|
| `expense-limit-v1` | `number \| null` | Monthly spending cap |
| `expense-theme-v1` | `'light' \| 'dark'` | Saved colour-scheme preference |

### Monthly Summary logic — `renderSummary()`

1. Group `transactions[]` by `YYYY-MM` derived from `new Date(createdAt)` in
   local timezone: `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`.
2. Sort months descending (most recent first).
3. For each month, build a `<li>` with the formatted month label
   (`Intl.DateTimeFormat('en-US', { year:'numeric', month:'long' })`) and the
   currency-formatted total.
4. If a spending limit is set and the entry is the current calendar month and
   its total ≥ limit, add a `.over-limit` CSS class to that `<li>`.
5. If the array is empty, show `#summary-empty` and return.
6. Add `renderSummary()` to the `renderAll()` call sequence.

### Spending limit logic

**`loadLimit()`** — reads `expense-limit-v1` from localStorage; returns the
parsed float or `null`.

**`saveLimit(value)`** — writes the value (or removes the key when value is
falsy) to localStorage.

**`setLimit(value)`** — validates the input is a positive number or empty;
updates the module-level `spendingLimit` variable; calls `saveLimit`; calls
`renderAll()` so the balance highlight and summary row update immediately.

**`renderBalance()` update** — after computing the current month's total,
compare it against `spendingLimit`. If limit is set and total ≥ limit, add
`.over-limit` class to `#balance-amount`'s parent card; otherwise remove it.

### Dark/Light mode logic

**`loadTheme()`** — reads `expense-theme-v1` from localStorage. If absent,
reads `window.matchMedia('(prefers-color-scheme: dark)').matches`; returns
`'dark'` or `'light'`.

**`applyTheme(theme)`** — sets `document.documentElement.setAttribute('data-theme', theme)`
and updates the toggle button's label/icon (`☀️` for dark mode, `🌙` for light
mode).

**`saveTheme(theme)`** — writes to localStorage under `expense-theme-v1`.

**Toggle click handler** — reads the current `data-theme` attribute, flips to
the other value, calls `applyTheme`, calls `saveTheme`.

**`init()` update** — call `loadTheme()` → `applyTheme()` and
`spendingLimit = loadLimit()` before the first `renderAll()`.

---

## Updated Traceability

| Requirement | Design element |
|---|---|
| 8.1 Monthly Summary View | `renderSummary()` groups by `YYYY-MM` |
| 8.2 Month label + total | `Intl.DateTimeFormat` label + currency total per `<li>` |
| 8.3 Summary updates on mutation | `renderSummary()` added to `renderAll()` |
| 8.4 Summary empty state | `#summary-empty` shown when array is empty |
| 8.5 Local timezone month | `new Date(createdAt).getFullYear() / getMonth()` |
| 9.1 Spending limit input | `#limit-form` + `#input-limit` in HTML |
| 9.2 Limit persisted | `saveLimit()` writes `expense-limit-v1` to localStorage |
| 9.3 Over-limit highlight | `.over-limit` class on balance card and summary row |
| 9.4 Under-limit — no highlight | `.over-limit` class removed when total < limit |
| 9.5 Clear limit removes highlight | `setLimit(null)` removes key; `renderAll()` removes class |
| 10.1 Theme toggle control | `#theme-toggle` button in `<header>` |
| 10.2 Immediate scheme switch | `applyTheme()` sets `data-theme` on `<html>` |
| 10.3 Theme persisted | `saveTheme()` writes `expense-theme-v1` to localStorage |
| 10.4 OS preference default | `prefers-color-scheme` checked in `loadTheme()` |
| 10.5 Dark-mode colour tokens | `[data-theme="dark"]` overrides all colour variables |



| Requirement | Design element |
|---|---|
| 1.1 Input Form fields | `#transaction-form`, `#input-name`, `#input-amount`, `#input-category` in index.html |
| 1.2 Submit adds transaction | Form submit handler → `addTransaction` → `renderAll` |
| 1.3 Validation error | `validateForm` + `#form-error` element |
| 1.4 Reset after add | Form reset + `#input-name.focus()` in submit handler |
| 2.1 List shows all entries | `renderList` iterates `transactions[]` |
| 2.2 Independent scroll | `#transaction-list` has `overflow-y: auto; max-height` in CSS |
| 2.3 Delete control per entry | `<button data-id>` rendered per `<li>` in `renderList` |
| 2.4 Delete updates list/balance/chart | `deleteTransaction` → `saveTransactions` → `renderAll` |
| 2.5 Empty state | `renderList` injects empty-state `<li>` when array is empty |
| 3.1 Balance at top, currency format | `renderBalance` + `Intl.NumberFormat` + balance card position |
| 3.2 Balance recalculates on mutation | `renderAll` called by both `addTransaction` and `deleteTransaction` |
| 3.3 Balance zero when empty | Sum of empty array = 0 |
| 4.1 Pie chart by category | `renderChart` builds per-category totals |
| 4.2 Chart updates on mutation | `renderChart` called inside `renderAll` |
| 4.3 Empty category omitted | Zero-total categories filtered before passing to Chart.js |
| 4.4 Chart.js from CDN | CDN `<script>` in `index.html` `<head>` |
| 5.1 Save on add | `saveTransactions` called inside `addTransaction` before form reset |
| 5.2 Save on delete | `saveTransactions` called inside `deleteTransaction` before `renderAll` |
| 5.3 Hydrate on load | `loadTransactions` called in `init` before first `renderAll` |
| 5.4 Empty localStorage | `loadTransactions` returns `[]`; empty states shown by render functions |
| 6.1 Vanilla stack | No frameworks imported anywhere |
| 6.2 One CSS, one JS | File structure enforced by folder rules |
| 6.3 Browser compatibility | Standard DOM APIs, no experimental features |
| 6.4 No backend | All operations on `localStorage` |
| 7.1 Responsive layout | Mobile-first CSS, `@media (min-width: 640px)` breakpoint |
| 7.2 Clean visual style | CSS custom properties, card shadows, typography scale |
| 7.3 Fast load | Single HTML file + one CSS + one JS + CDN script; no bundling overhead |
| 7.4 No perceptible lag | Synchronous in-memory mutations; DOM update on the same call stack |
