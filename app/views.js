// views.js — one renderer per hash route. Each returns HTML for #app
// and, where a chart is needed, exposes a mount step in mountCharts.
// Every figure comes from budget.js; every label from data.js.

import { CATEGORIES, categoryColor } from './data.js';
import { money, moneyWhole, pct, prettyDate, shortDate, escapeHtml } from './format.js';
import {
  totalIncome, totalSpending, totalSaved, totalBudget, spendingByCategory,
  budgetStatus, sortedTransactions, runningBalances, upcomingBills,
  unpaidBillsTotal, topSpendingCategories, monthHistory, reportInsights,
} from './budget.js';
import { drawDonut, drawMonthBars } from './charts.js';

function progressBar(percent, over) {
  const capped = Math.min(100, percent);
  const cls = over ? 'bar-fill over' : 'bar-fill';
  return '<div class="bar"><div class="' + cls + '" style="width:' + capped + '%"></div></div>';
}

function summaryCards(state) {
  const income = totalIncome(state);
  const spending = totalSpending(state);
  const saved = totalSaved(state);
  const remaining = totalBudget(state) - spending;
  return '<section class="cards" aria-label="Month summary">'
    + '<div class="card stat"><span class="stat-label">Income</span><strong class="stat-value">' + money(income) + '</strong><span class="stat-sub">Salary $4,200 + freelance $600</span></div>'
    + '<div class="card stat"><span class="stat-label">Spending</span><strong class="stat-value">' + money(spending) + '</strong><span class="stat-sub">' + sortedTransactions(state).filter((t) => t.kind === 'expense').length + ' expenses in November</span></div>'
    + '<div class="card stat good"><span class="stat-label">Saved</span><strong class="stat-value">' + money(saved) + '</strong><span class="stat-sub">' + pct(saved, income) + '% of income kept</span></div>'
    + '<div class="card stat"><span class="stat-label">Budget left</span><strong class="stat-value">' + money(remaining) + '</strong><span class="stat-sub">of ' + money(totalBudget(state)) + ' planned</span></div>'
    + '</section>';
}

function transactionRows(list, balances) {
  return list.map((t) => {
    const bal = balances ? balances.get(t.id) : null;
    const amount = (t.kind === 'income' ? '+' : '−') + money(t.amount).replace('$', '$');
    return '<tr><td>' + shortDate(t.date) + '</td>'
      + '<td>' + escapeHtml(t.desc) + '</td>'
      + '<td><span class="dot" style="background:' + categoryColor(t.category) + '"></span>' + escapeHtml(t.category) + '</td>'
      + '<td class="num ' + t.kind + '">' + amount + '</td>'
      + (balances ? '<td class="num">' + money(bal) + '</td>' : '')
      + '<td class="row-actions"><button type="button" data-action="edit-tx" data-id="' + t.id + '">Edit</button>'
      + '<button type="button" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td></tr>';
  }).join('');
}

export function viewDashboard(state) {
  const spending = totalSpending(state);
  const byCat = spendingByCategory(state);
  const top = topSpendingCategories(state, 6);
  const budgets = budgetStatus(state).slice().sort((a, b) => b.percent - a.percent).slice(0, 5);
  const recent = sortedTransactions(state).slice(0, 8);
  const bills = upcomingBills(state).slice(0, 5);
  const saved = totalSaved(state);
  const legend = top.map((c) => '<li><span class="dot" style="background:' + categoryColor(c.category) + '"></span>' + c.category + '<strong>' + money(c.amount) + '</strong></li>').join('');
  const budgetRows = budgets.map((b) => '<li class="budget-line"><div class="budget-line-head"><span>' + b.category + '</span><span>' + money(b.spent) + ' of ' + money(b.limit) + '</span></div>' + progressBar(b.percent, b.over) + '<span class="budget-line-sub">' + (b.over ? 'Over by ' + money(Math.abs(b.remaining)) : b.percent + '% used · ' + money(b.remaining) + ' left') + '</span></li>').join('');
  const recentRows = recent.map((t) => '<tr><td>' + shortDate(t.date) + '</td><td>' + escapeHtml(t.desc) + '</td><td><span class="dot" style="background:' + categoryColor(t.category) + '"></span>' + escapeHtml(t.category) + '</td><td class="num ' + t.kind + '">' + (t.kind === 'income' ? '+' : '−') + money(t.amount) + '</td></tr>').join('');
  const billRows = bills.map((b) => '<li class="bill-line"><span><strong>' + escapeHtml(b.name) + '</strong><span class="muted"> due ' + prettyDate(b.due) + '</span></span><strong>' + money(b.amount) + '</strong></li>').join('');
  return '<h1>November at a glance</h1>'
    + '<p class="lede">The Alvarez household brought in <strong>' + money(totalIncome(state)) + '</strong>, spent <strong>' + money(spending) + '</strong> and kept <strong>' + money(saved) + '</strong> — ' + pct(saved, totalIncome(state)) + '% of everything earned. ' + money(unpaidBillsTotal(state)) + ' of bills are still due before December.</p>'
    + summaryCards(state)
    + '<div class="grid-2">'
    + '<section class="card"><h2>Where the money went</h2><div class="chart-wrap"><canvas id="donut" width="260" height="260" role="img" aria-label="Donut chart of spending by category"></canvas><ul class="legend">' + legend + '</ul></div><p class="muted small">Housing is rent — fixed. Groceries and dining are where this household can actually move the number.</p></section>'
    + '<section class="card"><h2>Budgets — closest to the line</h2><ul class="budget-list">' + budgetRows + '</ul><p><a class="btn" href="#/budgets">See all budgets</a></p></section>'
    + '</div>'
    + '<div class="grid-2">'
    + '<section class="card"><h2>Recent transactions</h2><table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' + recentRows + '</tbody></table><p><a class="btn" href="#/transactions">All transactions</a></p></section>'
    + '<section class="card"><h2>Upcoming bills</h2><ul class="bill-list">' + billRows + '</ul><p class="muted">Unpaid bills total <strong>' + money(unpaidBillsTotal(state)) + '</strong>. Pay them from the Bills page — the list updates at once.</p><p><a class="btn" href="#/bills">Bills &amp; recurring</a></p><p><button type="button" class="btn ghost" data-action="reset-data">Reset demo data</button></p></section>'
    + '</div>';
}

export function viewTransactions(state, filter) {
  const balances = runningBalances(state);
  let list = sortedTransactions(state);
  const q = (filter.q || '').toLowerCase();
  if (q) list = list.filter((t) => t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  if (filter.category && filter.category !== 'All') list = list.filter((t) => t.category === filter.category);
  if (filter.kind && filter.kind !== 'All') list = list.filter((t) => t.kind === filter.kind);
  const options = ['All', ...CATEGORIES.map((c) => c.name), 'Income'].map((c) => '<option value="' + c + '"' + (filter.category === c ? ' selected' : '') + '>' + c + '</option>').join('');
  const rows = list.length ? transactionRows(list, balances) : '<tr><td colspan="6">No transactions match that filter. Clear the search or add one below.</td></tr>';
  const editing = filter.editing || null;
  const et = editing ? state.transactions.find((t) => t.id === editing) : null;
  return '<h1>Transactions</h1>'
    + '<p class="lede">Every dollar in and out, newest first, with a running balance. ' + list.length + ' shown of ' + state.transactions.length + ' in November.</p>'
    + '<section class="card filterbar"><label>Search <input id="tx-search" type="search" placeholder="e.g. GreenMart or rent" value="' + escapeHtml(filter.q || '') + '"></label>'
    + '<label>Category <select id="tx-category">' + options + '</select></label>'
    + '<label>Type <select id="tx-kind"><option value="All"' + (filter.kind === 'All' ? ' selected' : '') + '>All</option><option value="expense"' + (filter.kind === 'expense' ? ' selected' : '') + '>Spending</option><option value="income"' + (filter.kind === 'income' ? ' selected' : '') + '>Income</option></select></label></section>'
    + '<section class="card"><table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Balance</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></section>'
    + '<section class="card"><h2>' + (et ? 'Edit transaction' : 'Add a transaction') + '</h2>'
    + '<form id="tx-form" class="form-grid"><input type="hidden" id="tx-id" value="' + (et ? et.id : '') + '">'
    + '<label>Description <input id="tx-desc" required maxlength="80" value="' + escapeHtml(et ? et.desc : '') + '" placeholder="What was it?"></label>'
    + '<label>Amount ($) <input id="tx-amount" type="number" min="0.01" step="0.01" required value="' + (et ? et.amount : '') + '" placeholder="0.00"></label>'
    + '<label>Category <select id="tx-cat">' + CATEGORIES.map((c) => '<option' + (et && et.category === c.name ? ' selected' : '') + '>' + c.name + '</option>').join('') + '<option' + (et && et.category === 'Income' ? ' selected' : '') + '>Income</option></select></label>'
    + '<label>Date <input id="tx-date" type="date" required value="' + (et ? et.date : '2026-11-26') + '"></label>'
    + '<label>Type <select id="tx-kind-form"><option value="expense"' + (!et || et.kind === 'expense' ? ' selected' : '') + '>Spending</option><option value="income"' + (et && et.kind === 'income' ? ' selected' : '') + '>Income</option></select></label>'
    + '<div class="form-actions"><button class="btn primary" type="submit">' + (et ? 'Save changes' : 'Add transaction') + '</button>' + (et ? '<button type="button" class="btn ghost" data-action="cancel-edit">Cancel</button>' : '') + '</div></form></section>';
}

export function viewBudgets(state) {
  const status = budgetStatus(state);
  const cards = status.map((b) => '<article class="card budget-card"><h3><span class="dot" style="background:' + categoryColor(b.category) + '"></span>' + b.category + '</h3>'
    + '<p class="big">' + money(b.spent) + ' <span class="muted">of ' + money(b.limit) + '</span></p>'
    + progressBar(b.percent, b.over)
    + '<p class="' + (b.over ? 'over-text' : 'muted') + '">' + (b.over ? 'Over budget by ' + money(Math.abs(b.remaining)) : b.percent + '% used · ' + money(b.remaining) + ' left') + '</p>'
    + '<form class="inline-form" data-budget-form="' + b.category + '"><label>Monthly limit ($) <input type="number" min="0" step="1" required value="' + b.limit + '" aria-label="Monthly limit for ' + b.category + '"></label><button class="btn" type="submit">Update</button></form></article>').join('');
  return '<h1>Budgets</h1>'
    + '<p class="lede">Ten monthly envelopes totalling <strong>' + money(totalBudget(state)) + '</strong> against <strong>' + money(totalIncome(state)) + '</strong> of income. Change any limit — the dashboard, reports and progress bars update everywhere at once.</p>'
    + '<section class="cards budget-grid">' + cards + '</section>'
    + '<section class="card"><h2>How the envelopes work</h2><p>Rent is fixed and always first. Groceries, dining and household are the flexible three: if the month runs hot, they are the ones to trim, not the emergency fund. A category over its line shows in red here and on the dashboard — fix it by moving money, not by pretending it did not happen.</p></section>';
}

export function viewBills(state) {
  const upcoming = upcomingBills(state);
  const paid = [...state.bills].filter((b) => b.paid).sort((a, b) => (a.due < b.due ? -1 : 1));
  const upcomingRows = upcoming.map((b) => '<li class="bill-line"><span><strong>' + escapeHtml(b.name) + '</strong><span class="muted"> due ' + prettyDate(b.due) + ' · ' + escapeHtml(b.recurring) + '</span></span><span class="bill-actions"><strong>' + money(b.amount) + '</strong><button type="button" class="btn small" data-action="pay-bill" data-id="' + b.id + '">Mark paid</button></span></li>').join('');
  const paidRows = paid.map((b) => '<li class="bill-line paid"><span><strong>' + escapeHtml(b.name) + '</strong><span class="muted"> paid · due ' + prettyDate(b.due) + '</span></span><strong>' + money(b.amount) + '</strong></li>').join('');
  return '<h1>Bills &amp; recurring</h1>'
    + '<p class="lede"><strong>' + money(unpaidBillsTotal(state)) + '</strong> still to pay before December, across ' + upcoming.length + ' bills. Nothing here is a surprise — every regular payment lives on this page.</p>'
    + '<div class="grid-2"><section class="card"><h2>Coming up</h2><ul class="bill-list">' + (upcomingRows || '<li>Nothing due — every bill is paid.</li>') + '</ul></section>'
    + '<section class="card"><h2>Add a bill</h2><form id="bill-form" class="form-grid"><label>Bill name <input id="bill-name" required maxlength="60" placeholder="e.g. Phone — family plan"></label><label>Amount ($) <input id="bill-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label><label>Due date <input id="bill-due" type="date" required value="2026-12-01"></label><label>Repeats <select id="bill-recurring"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>One-off</option></select></label><div class="form-actions"><button class="btn primary" type="submit">Add bill</button></div></form><p class="muted small">Marking a bill paid moves it to the paid list below and drops it from the dashboard’s upcoming bills.</p></section></div>'
    + '<section class="card"><h2>Already paid</h2><ul class="bill-list">' + (paidRows || '<li>No bills paid yet this month.</li>') + '</ul></section>';
}

export function viewGoals(state) {
  const cards = state.goals.map((g) => {
    const p = g.target ? Math.round((g.saved / g.target) * 100) : 0;
    return '<article class="card goal-card"><h3>' + escapeHtml(g.name) + '</h3><p class="muted">' + escapeHtml(g.note) + '</p>'
      + '<p class="big">' + money(g.saved) + ' <span class="muted">of ' + money(g.target) + '</span></p>'
      + progressBar(p, false)
      + '<p class="muted">' + p + '% there · ' + money(g.target - g.saved) + ' to go</p>'
      + '<form class="inline-form" data-goal-form="' + g.id + '"><label>Add funds ($) <input type="number" min="1" step="1" required placeholder="50" aria-label="Add funds to ' + escapeHtml(g.name) + '"></label><button class="btn" type="submit">Add funds</button></form></article>';
  }).join('');
  const totalSavedGoals = state.goals.reduce((s, g) => s + g.saved, 0);
  return '<h1>Savings goals</h1>'
    + '<p class="lede">Four goals, <strong>' + money(totalSavedGoals) + '</strong> saved toward <strong>' + money(state.goals.reduce((s, g) => s + g.target, 0)) + '</strong>. November’s <strong>' + money(totalSaved(state)) + '</strong> surplus is the next deposit — add it to whichever goal matters most.</p>'
    + '<section class="cards budget-grid">' + cards + '</section>'
    + '<section class="card"><h2>Start a new goal</h2><form id="goal-form" class="form-grid"><label>Goal name <input id="goal-name" required maxlength="60" placeholder="e.g. Summer camp — Mateo"></label><label>Target ($) <input id="goal-target" type="number" min="1" step="1" required placeholder="1000"></label><label>Already saved ($) <input id="goal-saved" type="number" min="0" step="1" value="0"></label><label>Why it matters <input id="goal-note" maxlength="90" placeholder="One line about this goal"></label><div class="form-actions"><button class="btn primary" type="submit">Add goal</button></div></form></section>';
}

export function viewReports(state) {
  const months = monthHistory(state);
  const byCat = spendingByCategory(state);
  const total = totalSpending(state);
  const cats = CATEGORIES.map((c) => {
    const nov = byCat[c.name] || 0;
    const oct = months[1].byCategory[c.name] || 0;
    const sep = months[0].byCategory[c.name] || 0;
    return { name: c.name, sep, oct, nov };
  });
  const tableRows = cats.map((c) => '<tr><td><span class="dot" style="background:' + categoryColor(c.name) + '"></span>' + c.name + '</td><td class="num">' + money(c.sep) + '</td><td class="num">' + money(c.oct) + '</td><td class="num"><strong>' + money(c.nov) + '</strong></td><td class="num">' + Math.round((c.nov / total) * 100) + '%</td></tr>').join('');
  const top = topSpendingCategories(state, 5);
  const topRows = top.map((c, i) => '<li><span class="rank">' + (i + 1) + '</span>' + c.category + '<strong>' + money(c.amount) + '</strong><span class="muted">' + Math.round((c.amount / total) * 100) + '% of spending</span></li>').join('');
  const insights = reportInsights(state).map((ins) => '<article class="card insight"><h3>' + escapeHtml(ins.title) + '</h3><p>' + escapeHtml(ins.text) + '</p></article>').join('');
  return '<h1>Reports</h1>'
    + '<p class="lede">Three months side by side. November income <strong>' + money(totalIncome(state)) + '</strong>, spending <strong>' + money(total) + '</strong>, saved <strong>' + money(totalSaved(state)) + '</strong>.</p>'
    + '<section class="card"><h2>Income vs spending — September to November</h2><canvas id="monthbars" width="760" height="300" role="img" aria-label="Bar chart of income versus spending for September, October and November"></canvas><p class="legend-inline"><span class="dot" style="background:#1e5c46"></span>Income <span class="dot" style="background:#c96f3f"></span>Spending</p></section>'
    + '<div class="grid-2"><section class="card"><h2>Top spending — November</h2><ol class="top-list">' + topRows + '</ol></section>'
    + '<section class="card"><h2>Category breakdown</h2><table class="table"><thead><tr><th>Category</th><th class="num">Sep</th><th class="num">Oct</th><th class="num">Nov</th><th class="num">Share</th></tr></thead><tbody>' + tableRows + '</tbody></table></section></div>'
    + '<h2>What the numbers say</h2><section class="cards insights">' + insights + '</section>';
}

export function mountCharts(route, state) {
  if (route === 'dashboard') {
    const canvas = document.getElementById('donut');
    const spent = spendingByCategory(state);
    const entries = Object.entries(spent)
      .filter(([, amount]) => amount > 0)
      .map(([category, amount]) => ({ category, amount, color: categoryColor(category) }));
    drawDonut(canvas, entries);
  }
  if (route === 'reports') {
    drawMonthBars(document.getElementById('monthbars'), monthHistory(state));
  }
}

export const ROUTES = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  budgets: viewBudgets,
  bills: viewBills,
  goals: viewGoals,
  reports: viewReports,
};
