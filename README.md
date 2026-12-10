# 💰 Expense & Budget Visualizer

A mobile-friendly web app for tracking daily spending — no server, no sign-up, no install. Open the file in a browser and start logging.

---

## Features

### Core
- **Add transactions** — record a purchase by name, amount, and category (Food, Transport, Fun)
- **Transaction list** — scrollable history of every entry with one-click delete
- **Live total balance** — recalculates instantly whenever you add or remove a transaction
- **Spending pie chart** — visual breakdown by category, powered by Chart.js

### Extended
- **Monthly summary** — totals grouped by calendar month, sorted most-recent first
- **Spending limit** — set a monthly budget cap; the balance card and current-month row turn amber when you hit it
- **Dark / light mode** — toggle in the header; preference is saved and respects your OS setting on first load

---

## Getting Started

No build step or dependencies to install.

1. Clone or download this repository.
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

That's it. All data is saved in your browser's Local Storage and persists across reloads.

---

## Project Structure

```
index.html        ← single-page app shell
css/
  style.css       ← all styling (mobile-first, dark-mode tokens)
js/
  app.js          ← all application logic (vanilla JS, no frameworks)
```

---

## How to Use

| Action | How |
|---|---|
| Add a transaction | Fill in Item Name, Amount, and Category, then click **Add Transaction** |
| Delete a transaction | Click the **×** button on any list row |
| Set a budget cap | Enter an amount in the monthly limit field and click **Save Limit** |
| Clear the limit | Set the field to empty and save |
| Switch colour scheme | Click **🌙 Dark** / **☀️ Light** in the top-right corner |

---

## Tech Stack

| Layer | Choice |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (custom properties, flexbox, `@media` breakpoints) |
| Logic | Vanilla JavaScript (ES2020, IIFE, no frameworks) |
| Chart | [Chart.js 4](https://www.chartjs.org/) via CDN |
| Storage | Browser `localStorage` (client-side only, no backend) |

---

## Browser Support

Works in any modern browser. Tested in Chrome, Firefox, Edge, and Safari.  
Minimum supported viewport width: 320 px.

---

## Local Storage Keys

| Key | Contents |
|---|---|
| `expense-visualizer-v1` | JSON array of all transactions |
| `expense-limit-v1` | Saved monthly spending limit (number) |
| `expense-theme-v1` | Saved colour-scheme preference (`"light"` or `"dark"`) |

To reset all data, open DevTools → Application → Local Storage and clear the keys above, or use your browser's "Clear site data" option.

---

## License

This project was built as part of **CodingCamp — 7 December 2026** by **aurelarta**.
