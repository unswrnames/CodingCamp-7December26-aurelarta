(function () {
  'use strict';

  // --- CONSTANTS ---
  const STORAGE_KEY = 'expense-visualizer-v1';
  const LIMIT_KEY = 'expense-limit-v1';
  const THEME_KEY = 'expense-theme-v1';
  const CATEGORIES = ['Food', 'Transport', 'Fun'];

  // --- STATE ---
  let transactions = [];
  let spendingLimit = null;

  // --- PERSISTENCE ---
  function loadTransactions() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  }

  function saveTransactions() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) {
      console.warn('Could not save transactions to localStorage:', e);
    }
  }

  function loadLimit() {
    var raw = localStorage.getItem(LIMIT_KEY);
    if (raw === null) return null;
    var parsed = parseFloat(raw);
    return isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  function saveLimit(value) {
    if (!value || value <= 0) {
      localStorage.removeItem(LIMIT_KEY);
    } else {
      try {
        localStorage.setItem(LIMIT_KEY, String(value));
      } catch (e) {
        console.warn('Could not save limit to localStorage:', e);
      }
    }
  }

  function loadTheme() {
    var stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.warn('Could not save theme to localStorage:', e);
    }
  }

  // --- MUTATION ---

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return String(Date.now()) + '-' + Math.random().toString(36).slice(2);
  }

  function addTransaction(name, amount, category) {
    const transaction = {
      id: generateId(),
      name: name,
      amount: amount,
      category: category,
      createdAt: Date.now()
    };
    transactions.push(transaction);
    saveTransactions();
    renderAll();
  }

  function deleteTransaction(id) {
    transactions = transactions.filter(function (t) { return t.id !== id; });
    saveTransactions();
    renderAll();
  }

  function setLimit(value) {
    var num = parseFloat(value);
    if (value === '' || value === null || value === undefined) {
      spendingLimit = null;
    } else if (isFinite(num) && num > 0) {
      spendingLimit = num;
    } else {
      return; // invalid input, do nothing
    }
    saveLimit(spendingLimit);
    renderAll();
  }

  // --- RENDER ---

  function renderBalance() {
    var total = transactions.reduce(function (sum, t) { return sum + t.amount; }, 0);
    var formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
    document.getElementById('balance-amount').textContent = formatted;

    // Compute current-month total for over-limit check
    var now = new Date();
    var currentKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    var monthTotal = transactions.reduce(function (sum, t) {
      var d = new Date(t.createdAt);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      return key === currentKey ? sum + t.amount : sum;
    }, 0);

    var balanceCard = document.getElementById('balance-section');
    if (spendingLimit && monthTotal >= spendingLimit) {
      balanceCard.classList.add('over-limit');
    } else {
      balanceCard.classList.remove('over-limit');
    }
  }

  function renderList() {
    var categoryColors = {
      Food: '#6C63FF',
      Transport: '#FF6584',
      Fun: '#43C6AC'
    };

    var list = document.getElementById('transaction-list');
    list.innerHTML = '';

    if (transactions.length === 0) {
      var emptyLi = document.createElement('li');
      emptyLi.id = 'empty-state';
      emptyLi.textContent = 'No transactions yet.';
      list.appendChild(emptyLi);
      return;
    }

    var formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

    transactions.forEach(function (t) {
      var li = document.createElement('li');
      li.className = 'transaction-item';

      var badge = document.createElement('span');
      badge.className = 'category-badge';
      badge.style.backgroundColor = categoryColors[t.category] || '#999';

      var info = document.createElement('span');
      info.className = 'transaction-info';
      info.textContent = t.name + ' — ' + formatter.format(t.amount) + ' (' + t.category + ')';

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.setAttribute('data-id', t.id);
      deleteBtn.textContent = '✕';

      li.appendChild(badge);
      li.appendChild(info);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });
  }

  function renderChart() {
    var canvas = document.getElementById('spending-chart');
    var categoryColors = {
      Food: '#6C63FF',
      Transport: '#FF6584',
      Fun: '#43C6AC'
    };

    var totals = {};
    CATEGORIES.forEach(function (cat) { totals[cat] = 0; });
    transactions.forEach(function (t) {
      if (totals[t.category] !== undefined) {
        totals[t.category] += t.amount;
      }
    });

    var filteredCategories = CATEGORIES.filter(function (cat) { return totals[cat] > 0; });
    var filteredData = filteredCategories.map(function (cat) { return totals[cat]; });
    var filteredColors = filteredCategories.map(function (cat) { return categoryColors[cat]; });

    if (typeof Chart === 'undefined') {
      var fallbackParent = canvas.parentElement;
      fallbackParent.innerHTML = '<p class="chart-fallback">Chart unavailable: Chart.js failed to load.</p>';
      return;
    }

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    chartInstance = new Chart(canvas, {
      type: 'pie',
      data: {
        labels: filteredCategories,
        datasets: [{
          data: filteredData,
          backgroundColor: filteredColors
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  function renderSummary() {
    var list = document.getElementById('summary-list');
    var emptyItem = document.getElementById('summary-empty');

    // Remove all existing month rows (keep #summary-empty in the DOM)
    Array.prototype.slice.call(list.children).forEach(function (child) {
      if (child.id !== 'summary-empty') {
        list.removeChild(child);
      }
    });

    if (transactions.length === 0) {
      emptyItem.style.display = '';
      return;
    }

    emptyItem.style.display = 'none';

    // Group by YYYY-MM using local timezone
    var groups = {};
    transactions.forEach(function (t) {
      var date = new Date(t.createdAt);
      var key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
      if (!groups[key]) {
        groups[key] = { year: date.getFullYear(), month: date.getMonth(), total: 0 };
      }
      groups[key].total += t.amount;
    });

    // Sort months descending (most recent first)
    var keys = Object.keys(groups).sort(function (a, b) {
      return b.localeCompare(a);
    });

    var now = new Date();
    var currentKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');

    var monthFormatter = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long' });
    var currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

    keys.forEach(function (key) {
      var entry = groups[key];
      var li = document.createElement('li');
      li.className = 'summary-item';

      // Label (left)
      var label = document.createElement('span');
      label.className = 'summary-month';
      var labelDate = new Date(entry.year, entry.month, 1);
      label.textContent = monthFormatter.format(labelDate);

      // Total (right)
      var total = document.createElement('span');
      total.className = 'summary-total';
      total.textContent = currencyFormatter.format(entry.total);

      li.appendChild(label);
      li.appendChild(total);

      // Apply over-limit class to current month row if threshold met
      if (key === currentKey && spendingLimit && entry.total >= spendingLimit) {
        li.classList.add('over-limit');
      } else {
        li.classList.remove('over-limit');
      }

      list.appendChild(li);
    });
  }

  function renderAll() {
    renderBalance();
    renderList();
    renderChart();
    renderSummary();
  }

  // --- VALIDATION ---

  function validateForm(name, amount, category) {
    if (!name || name.trim() === '') {
      return { valid: false, message: 'Item name is required.' };
    }
    if (isNaN(amount) || amount <= 0) {
      return { valid: false, message: 'Enter a positive amount.' };
    }
    if (!CATEGORIES.includes(category)) {
      return { valid: false, message: 'Select a category.' };
    }
    return { valid: true };
  }

  // --- THEME ---

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
    }
  }

  // --- CHART ---
  var chartInstance = null;

  // --- INIT ---

  function init() {
    transactions = loadTransactions();
    spendingLimit = loadLimit();
    applyTheme(loadTheme());
    renderAll();

    var form = document.getElementById('transaction-form');
    var formError = document.getElementById('form-error');

    // Single delegated listener for delete buttons — attached once, never re-added.
    document.getElementById('transaction-list').addEventListener('click', function (event) {
      var target = event.target.closest('[data-id]');
      if (target) {
        deleteTransaction(target.getAttribute('data-id'));
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = document.getElementById('input-name').value.trim();
      var amount = document.getElementById('input-amount').value;
      var category = document.getElementById('input-category').value;

      var result = validateForm(name, +amount, category);

      if (!result.valid) {
        formError.textContent = result.message;
        return;
      }

      formError.textContent = '';
      addTransaction(name, +amount, category);
      form.reset();
      document.getElementById('input-name').focus();
    });

    var limitForm = document.getElementById('limit-form');
    limitForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var val = document.getElementById('input-limit').value;
      setLimit(val === '' ? null : val);
    });

    var themeToggle = document.getElementById('theme-toggle');
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') || 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      saveTheme(next);
    });
  }

  document.addEventListener('DOMContentLoaded', init);

})();
