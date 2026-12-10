(function () {
  'use strict';

  // --- CONSTANTS ---
  const STORAGE_KEY = 'expense-visualizer-v1';
  const CATEGORIES = ['Food', 'Transport', 'Fun'];

  // --- STATE ---
  let transactions = [];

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

  // --- RENDER ---

  function renderBalance() {
    var total = transactions.reduce(function (sum, t) { return sum + t.amount; }, 0);
    var formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
    document.getElementById('balance-amount').textContent = formatted;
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

  function renderAll() {
    renderBalance();
    renderList();
    renderChart();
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

  // --- CHART ---
  var chartInstance = null;

  // --- INIT ---

  function init() {
    transactions = loadTransactions();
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
  }

  document.addEventListener('DOMContentLoaded', init);

})();
