# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly, single-page web application
that helps users track their daily spending without any server or backend.
Users can record transactions by name, amount, and category; view a scrollable
history of those transactions; see their total balance update in real time; and
inspect a pie chart showing spending distribution across categories. All data is
persisted in the browser's Local Storage so it survives page reloads. The
deliverable is a self-contained HTML/CSS/JavaScript project with exactly one CSS
file and one JavaScript file.

## Glossary

| Term | Definition |
|---|---|
| **Transaction** | A single spending entry consisting of an item name, a numeric amount, and a category. |
| **Category** | One of three fixed spending labels: Food, Transport, or Fun. |
| **Total Balance** | The sum of amounts across all stored transactions, displayed prominently at the top of the page. |
| **Transaction List** | The scrollable area that renders every stored transaction with its name, amount, category, and a delete control. |
| **Pie Chart** | A circular chart rendered with Chart.js that divides the spending total proportionally among the three categories. |
| **Local Storage** | The browser's built-in client-side key-value store (`window.localStorage`) used as the sole persistence layer. |
| **Input Form** | The HTML form through which the user enters a new transaction's item name, amount, and category. |
| **App** | The Expense & Budget Visualizer web application described in this document. |
| **Modern Browser** | Chrome, Firefox, Edge, or Safari at a currently supported version. |

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to fill in an item name, amount, and category and
submit the form, so that the transaction is recorded immediately.

#### Acceptance Criteria

1.1 THE App SHALL render an Input Form containing a text field for item name, a
numeric field for amount, and a dropdown selector with exactly the options Food,
Transport, and Fun.

1.2 WHEN the user submits the Input Form with all three fields populated and the
amount greater than zero, THE App SHALL add a new Transaction to the Transaction
List and update the Total Balance and Pie Chart without a page reload.

1.3 WHEN the user submits the Input Form with any field empty or with an amount
of zero or less, THE App SHALL display an inline validation error message and
SHALL NOT add a Transaction.

1.4 WHEN a Transaction is successfully added, THE App SHALL clear all Input Form
fields and return focus to the item name field.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a
scrollable list, so that I can review and manage my spending history.

#### Acceptance Criteria

2.1 THE App SHALL render a Transaction List that displays every stored
Transaction in the order it was added, showing the item name, amount, and
category for each entry.

2.2 WHILE the Transaction List contains more entries than fit in its visible
area, THE App SHALL scroll the list independently of the rest of the page.

2.3 THE App SHALL render a delete control for each Transaction entry in the
Transaction List.

2.4 WHEN the user activates the delete control for a Transaction, THE App SHALL
remove that Transaction from the Transaction List and update the Total Balance
and Pie Chart immediately.

2.5 WHEN no Transactions exist, THE App SHALL display an empty-state message
inside the Transaction List area.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total spending at a glance, so that I
know how much I have spent overall.

#### Acceptance Criteria

3.1 THE App SHALL display the Total Balance in a prominent position at the top
of the page, formatted as a currency value.

3.2 WHEN a Transaction is added or deleted, THE App SHALL recalculate and
re-render the Total Balance within the same user interaction, before the user
takes any further action.

3.3 WHEN no Transactions exist, THE App SHALL display a Total Balance of zero.

---

### Requirement 4: Pie Chart

**User Story:** As a user, I want to see a visual breakdown of my spending by
category, so that I can understand where my money is going.

#### Acceptance Criteria

4.1 THE App SHALL render a Pie Chart that shows the proportional spending
amount for each of the three Categories: Food, Transport, and Fun.

4.2 WHEN a Transaction is added or deleted, THE App SHALL update the Pie Chart
to reflect the new category totals within the same user interaction.

4.3 WHEN a Category has no Transactions, THE App SHALL omit that Category from
the Pie Chart (or show it as a zero-sized segment, keeping the chart
well-formed).

4.4 THE App SHALL load Chart.js from a CDN and use it to render the Pie Chart.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between sessions,
so that I do not lose my data when I close or refresh the browser.

#### Acceptance Criteria

5.1 WHEN a Transaction is added, THE App SHALL write the updated Transaction
collection to Local Storage before the Input Form is cleared.

5.2 WHEN a Transaction is deleted, THE App SHALL write the updated Transaction
collection to Local Storage before the UI is updated.

5.3 WHEN the App loads, THE App SHALL read all Transactions from Local Storage
and render them in the Transaction List, Total Balance, and Pie Chart before
any user interaction is possible.

5.4 IF Local Storage is empty on load, THEN THE App SHALL initialise with an
empty Transaction collection and display appropriate empty states.

---

### Requirement 6: Technical Constraints

**User Story:** As a developer, I want the project to follow a strict, simple
file structure so that the code stays maintainable and portable.

#### Acceptance Criteria

6.1 THE App SHALL be implemented using only HTML, CSS, and vanilla JavaScript
with no JavaScript frameworks or build tools.

6.2 THE App SHALL contain exactly one CSS file located at `css/style.css` and
exactly one JavaScript file located at `js/app.js`.

6.3 THE App SHALL function correctly in modern browsers (Chrome, Firefox, Edge,
and Safari) without any installation or server setup.

6.4 THE App SHALL require no backend server; all data operations SHALL be
performed client-side using Local Storage.

---

### Requirement 7: Responsive and Visual Design

**User Story:** As a mobile user, I want the interface to look and work well on a
phone screen, so that I can track spending on the go.

#### Acceptance Criteria

7.1 THE App SHALL use a responsive layout that adapts to viewport widths from
320 px up to desktop screen sizes, with no horizontal scrollbar on mobile.

7.2 THE App SHALL apply a clean, minimal visual style with clear typographic
hierarchy, sufficient colour contrast, and consistent spacing.

7.3 THE App SHALL load and become interactive in under three seconds on a
standard broadband connection.

7.4 WHEN the user interacts with any control (form submission, deletion, chart
update), THE App SHALL reflect the change with no perceptible lag.
