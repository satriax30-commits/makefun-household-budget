// main.js — router and event wiring for Hearth & Ledger.
// Hash routes: #/ dashboard, #/transactions, #/budgets, #/bills,
// #/goals, #/reports. State lives in data.js; views render it;
// this file only routes, listens and saves.

import { loadState, saveState, resetState, nextId } from './data.js';
import { ROUTES, mountCharts } from './views.js';

let state = loadState();
let notice = '';
const filter = { q: '', category: 'All', kind: 'All', editing: null };

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[path] ? path : 'dashboard';
}

function render() {
  const route = currentRoute();
  const app = document.getElementById('app');
  const view = ROUTES[route];
  const html = route === 'transactions' ? view(state, filter) : view(state);
  app.innerHTML = (notice ? '<p class="notice" role="status">' + notice + '</p>' : '') + html;
  notice = '';
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  mountCharts(route, state);
  document.title = 'Hearth & Ledger — ' + route.charAt(0).toUpperCase() + route.slice(1);
}

function rerenderKeepingSearchFocus() {
  const search = document.getElementById('tx-search');
  const value = search ? search.value : '';
  const caret = search ? search.selectionStart : 0;
  render();
  const again = document.getElementById('tx-search');
  if (again) {
    again.focus();
    try { again.setSelectionRange(caret, caret); } catch { /* older browsers */ }
    void value;
  }
}

function amountOf(input) {
  const n = Number(input.value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

function bindEvents() {
  window.addEventListener('hashchange', () => {
    filter.editing = null;
    render();
  });

  document.getElementById('app').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'delete-tx') {
      const tx = state.transactions.find((t) => t.id === button.dataset.id);
      if (tx && window.confirm('Delete "' + tx.desc + '" (' + tx.amount.toFixed(2) + ')?')) {
        state.transactions = state.transactions.filter((t) => t.id !== button.dataset.id);
        saveState(state);
        notice = 'Deleted “' + tx.desc + '”.';
        render();
      }
    }
    if (action === 'edit-tx') {
      filter.editing = button.dataset.id;
      render();
      const form = document.getElementById('tx-form');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (action === 'cancel-edit') {
      filter.editing = null;
      render();
    }
    if (action === 'pay-bill') {
      const bill = state.bills.find((b) => b.id === button.dataset.id);
      if (bill) {
        bill.paid = true;
        saveState(state);
        notice = 'Marked “' + bill.name + '” paid.';
        render();
      }
    }
    if (action === 'reset-data') {
      if (window.confirm('Reset to the November 2026 demo figures? Your edits will be lost.')) {
        state = resetState();
        filter.q = '';
        filter.category = 'All';
        filter.kind = 'All';
        filter.editing = null;
        notice = 'Demo data restored for November 2026.';
        render();
      }
    }
  });

  document.getElementById('app').addEventListener('input', (event) => {
    if (event.target.id === 'tx-search') {
      filter.q = event.target.value;
      rerenderKeepingSearchFocus();
    }
  });

  document.getElementById('app').addEventListener('change', (event) => {
    if (event.target.id === 'tx-category') {
      filter.category = event.target.value;
      render();
    }
    if (event.target.id === 'tx-kind') {
      filter.kind = event.target.value;
      render();
    }
  });

  document.getElementById('app').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.id === 'tx-form') {
      const amount = amountOf(document.getElementById('tx-amount'));
      const desc = document.getElementById('tx-desc').value.trim();
      const date = document.getElementById('tx-date').value;
      const category = document.getElementById('tx-cat').value;
      const kind = document.getElementById('tx-kind-form').value;
      if (!amount || !desc || !date) return;
      const id = document.getElementById('tx-id').value;
      if (id) {
        const tx = state.transactions.find((t) => t.id === id);
        if (tx) Object.assign(tx, { desc, amount, date, category, kind });
        notice = 'Updated “' + desc + '”.';
      } else {
        state.transactions.push({ id: nextId(state, 't'), date, desc, category, amount, kind });
        notice = 'Added “' + desc + '” (' + amount.toFixed(2) + ').';
      }
      filter.editing = null;
      saveState(state);
      render();
    }
    if (form.id === 'bill-form') {
      const amount = amountOf(document.getElementById('bill-amount'));
      const name = document.getElementById('bill-name').value.trim();
      const due = document.getElementById('bill-due').value;
      const recurring = document.getElementById('bill-recurring').value;
      if (!amount || !name || !due) return;
      state.bills.push({ id: nextId(state, 'b'), name, amount, due, paid: false, recurring });
      saveState(state);
      notice = 'Added bill “' + name + '”, due ' + due + '.';
      render();
    }
    if (form.id === 'goal-form') {
      const target = amountOf(document.getElementById('goal-target'));
      const saved = Number(document.getElementById('goal-saved').value) || 0;
      const name = document.getElementById('goal-name').value.trim();
      const note = document.getElementById('goal-note').value.trim() || 'A new thing to save for.';
      if (!target || !name) return;
      state.goals.push({ id: nextId(state, 'g'), name, target, saved: Math.min(saved, target), note });
      saveState(state);
      notice = 'Added goal “' + name + '”.';
      render();
    }
    const budgetCategory = form.dataset.budgetForm;
    if (budgetCategory) {
      const input = form.querySelector('input');
      const limit = Number(input.value);
      if (Number.isFinite(limit) && limit >= 0) {
        const budget = state.budgets.find((b) => b.category === budgetCategory);
        if (budget) budget.limit = Math.round(limit);
        saveState(state);
        notice = budgetCategory + ' budget set to $' + Math.round(limit) + ' a month.';
        render();
      }
    }
    const goalId = form.dataset.goalForm;
    if (goalId) {
      const input = form.querySelector('input');
      const add = Number(input.value);
      const goal = state.goals.find((g) => g.id === goalId);
      if (goal && Number.isFinite(add) && add > 0) {
        goal.saved = Math.min(goal.target, Math.round((goal.saved + add) * 100) / 100);
        saveState(state);
        notice = 'Added $' + add.toFixed(2) + ' to “' + goal.name + '” — now $' + goal.saved.toFixed(2) + ' saved.';
        render();
      }
    }
  });
}

bindEvents();
render();
