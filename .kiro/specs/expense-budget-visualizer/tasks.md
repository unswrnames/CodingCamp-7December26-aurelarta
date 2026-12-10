# Implementation Plan

## Overview

Build the Expense & Budget Visualizer as three files (`index.html`,
`css/style.css`, `js/app.js`). Work proceeds in nine groups: scaffold → HTML
structure → persistence → mutations → render layer → form logic → startup →
styling → manual verification. Each group depends on the previous one being
functional.

## Tasks

- [x] 1. Scaffold project file structure
  - [ ] 1.1 Create `index.html` with `<head>` (viewport meta, charset, title, Chart.js CDN `<script>`, CSS `<link>`) and `<body>` placeholder sections (header, balance card, form, list, chart)
    _Requirements: 6.1, 6.2, 6.3_
  - [ ] 1.2 Create `css/style.css` with the `:root` block defining all CSS custom properties (`--color-primary`, `--color-food`, `--color-transport`, `--color-fun`, `--color-bg`, `--color-surface`, `--color-text`, `--color-error`, `--radius`, `--shadow`)
    _Requirements: 6.2, 7.2_
  - [ ] 1.3 Create `js/app.js` as an IIFE stub with section comments: `CONSTANTS`, `STATE`, `PERSISTENCE`, `MUTATION`, `RENDER`, `VALIDATION`, `CHART`, `INIT`
    _Requirements: 6.1, 6.2_

- [x] 2. Build the HTML structure
  - [ ] 2.1 Add the page `<header>` with the app title and emoji icon
    _Requirements: 7.2_
  - [ ] 2.2 Add the balance card section: a `<section>` containing a label and `<span id="balance-amount">`
    _Requirements: 3.1_
  - [ ] 2.3 Add the Input Form: `<form id="transaction-form">` with `<input id="input-name" type="text">`, `<input id="input-amount" type="number">`, `<select id="input-category">` (options: Food, Transport, Fun), a submit button, and `<p id="form-error">` for validation messages
    _Requirements: 1.1, 1.3_
  - [ ] 2.4 Add the Transaction List section: `<section>` containing `<ul id="transaction-list">` with a static `<li id="empty-state">` placeholder inside
    _Requirements: 2.1, 2.2, 2.5_
  - [ ] 2.5 Add the chart section: `<section>` containing `<canvas id="spending-chart">`
    _Requirements: 4.1, 4.4_

- [x] 3. Implement persistence layer in `app.js`
  - [ ] 3.1 Define `STORAGE_KEY = 'expense-visualizer-v1'` and `CATEGORIES = ['Food', 'Transport', 'Fun']` in the CONSTANTS block
    _Requirements: 5.1, 5.2_
  - [ ] 3.2 Implement `loadTransactions()`: read `localStorage.getItem(STORAGE_KEY)`, wrap `JSON.parse` in `try/catch` (fall back to `[]` and clear the bad key on parse error), return the array
    _Requirements: 5.3, 5.4_
  - [ ] 3.3 Implement `saveTransactions()`: wrap `localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))` in `try/catch`; log a console warning on failure but do not throw
    _Requirements: 5.1, 5.2_

- [x] 4. Implement mutation functions in `app.js`
  - [ ] 4.1 Implement ID generation helper: use `crypto.randomUUID()` when available, fall back to `` String(Date.now()) + '-' + Math.random().toString(36).slice(2) ``
    _Requirements: 6.3_
  - [ ] 4.2 Implement `addTransaction(name, amount, category)`: construct a Transaction object `{ id, name, amount, category, createdAt: Date.now() }`, push to `transactions[]`, call `saveTransactions()`, call `renderAll()`
    _Requirements: 1.2, 5.1_
  - [ ] 4.3 Implement `deleteTransaction(id)`: reassign `transactions` to the filtered array excluding the matching `id`, call `saveTransactions()`, call `renderAll()`
    _Requirements: 2.4, 5.2_

- [x] 5. Implement the render layer in `app.js`
  - [ ] 5.1 Implement `renderBalance()`: sum all `transaction.amount` values, format with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`, set `#balance-amount` textContent
    _Requirements: 3.1, 3.2, 3.3_
  - [ ] 5.2 Implement `renderList()`: clear `#transaction-list` innerHTML; if empty show `#empty-state` text and return; otherwise create one `<li>` per transaction with a category colour badge, item name, formatted amount, and a `<button data-id="…">` delete button; attach a single delegated click listener that calls `deleteTransaction`
    _Requirements: 2.1, 2.3, 2.4, 2.5_
  - [ ] 5.3 Implement `renderChart()`: compute per-category totals; filter to non-zero entries; destroy any existing `chartInstance` before creating a new one; create a `Chart` on `#spending-chart` of type `'pie'` with filtered labels, data, and category colours; guard with `typeof Chart !== 'undefined'` and render a plain-text fallback when Chart.js is absent
    _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [ ] 5.4 Implement `renderAll()`: call `renderBalance()`, `renderList()`, `renderChart()` in sequence
    _Requirements: 1.2, 2.4, 3.2, 4.2_

- [x] 6. Implement form validation and submission in `app.js`
  - [ ] 6.1 Implement `validateForm(name, amount, category)`: return `{ valid: false, message: 'Item name is required.' }` for blank name; `{ valid: false, message: 'Enter a positive amount.' }` for NaN or ≤ 0 amount; `{ valid: false, message: 'Select a category.' }` for invalid category; otherwise `{ valid: true }`
    _Requirements: 1.3_
  - [ ] 6.2 Attach a `submit` listener to `#transaction-form`: prevent default; read and trim field values; call `validateForm`; on failure set `#form-error` textContent and return; on success clear `#form-error`, call `addTransaction`, reset the form, focus `#input-name`
    _Requirements: 1.2, 1.3, 1.4_

- [x] 7. Wire up startup in `app.js`
  - [ ] 7.1 Implement `init()`: call `loadTransactions()`, assign the result to `transactions[]`, then call `renderAll()`
    _Requirements: 5.3, 5.4_
  - [ ] 7.2 Call `init()` inside a `DOMContentLoaded` event listener at the bottom of the IIFE
    _Requirements: 5.3_

- [x] 8. Style the application in `css/style.css`
  - [ ] 8.1 Apply base (mobile-first) layout styles: full-width single-column stacking, `box-sizing: border-box`, body background `--color-bg`, font stack, base spacing
    _Requirements: 7.1, 7.2_
  - [ ] 8.2 Style the balance card: `--color-surface` background, `--shadow`, `--radius`, large bold typography for the amount
    _Requirements: 3.1, 7.2_
  - [ ] 8.3 Style the Input Form: stacked fields (mobile), styled inputs and select, primary-coloured submit button with hover state, error paragraph using `--color-error` hidden by default
    _Requirements: 1.1, 1.3, 7.2_
  - [ ] 8.4 Style the Transaction List: `max-height` + `overflow-y: auto`; each `<li>` as a flex row with badge, name, amount, delete button; colour-coded category badges using the colour variables
    _Requirements: 2.2, 2.3, 7.2_
  - [ ] 8.5 Style the chart section: centred canvas with a sensible `max-width`, `--color-surface` card treatment
    _Requirements: 4.1, 7.2_
  - [ ] 8.6 Add `@media (min-width: 640px)` breakpoint: form fields in a flex row; transaction list and chart section side-by-side
    _Requirements: 7.1_
  - [ ] 8.7 Verify no horizontal overflow at 320 px viewport width in browser DevTools; fix any overflowing elements
    _Requirements: 7.1_

- [x] 9. End-to-end manual verification
  - [ ] 9.1 Open `index.html` in Chrome, Firefox, Edge, and Safari; confirm the page loads and is interactive with no console errors
    _Requirements: 6.3, 7.3_
  - [ ] 9.2 Test happy-path add: fill all fields, submit; verify list entry, balance, and pie chart all update
    _Requirements: 1.2, 2.1, 3.2, 4.2_
  - [ ] 9.3 Test validation: submit with empty name, amount = 0, amount = −5; verify error message appears each time and no transaction is added
    _Requirements: 1.3_
  - [ ] 9.4 Test delete: add two transactions, delete one; verify removal, balance decrease, and chart update; delete the last one and verify empty state and $0.00 balance
    _Requirements: 2.4, 2.5, 3.3, 4.3_
  - [ ] 9.5 Test persistence: add transactions, reload the page; verify all entries reappear in list, balance, and chart
    _Requirements: 5.1, 5.2, 5.3_
  - [ ] 9.6 Test the balance invariant (Property 1): add three transactions with known amounts, confirm displayed balance equals their exact sum
    _Requirements: 3.1, 3.2_
  - [ ] 9.7 Test localStorage error path: open in a private/incognito window, add a transaction; verify the app functions for the session
    _Requirements: 5.1_

## Notes

- Tasks 1–7 must be fully complete before beginning task 8 (styling). The app
  should be functionally correct but unstyled at that checkpoint.
- Task 9 (verification) runs against the finished, styled app.
- No automated test framework is used (NFR-1); all verification is manual in
  the browser.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3"] },
    { "id": 3, "tasks": ["4.1", "4.2", "4.3"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 5, "tasks": ["6.1", "6.2"] },
    { "id": 6, "tasks": ["7.1", "7.2"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4", "8.5", "8.6", "8.7"] },
    { "id": 8, "tasks": ["9.1", "9.2", "9.3", "9.4", "9.5", "9.6", "9.7"] }
  ]
}
```
