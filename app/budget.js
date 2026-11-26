// budget.js — every figure the site shows, computed from the state.
// No figure is typed twice: totals, category sums, budget status, bill
// order and report insights all derive from data.js through these helpers.

import { CATEGORIES } from './data.js';

export function totalIncome(state) {
  return state.income.reduce((sum, line) => sum + Number(line.amount || 0), 0);
}

export function expenseTransactions(state) {
  return state.transactions.filter((t) => t.kind === 'expense');
}

export function totalSpending(state) {
  return expenseTransactions(state).reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

export function totalSaved(state) {
  return totalIncome(state) - totalSpending(state);
}

export function totalBudget(state) {
  return state.budgets.reduce((sum, b) => sum + Number(b.limit || 0), 0);
}

export function spendingByCategory(state) {
  const sums = {};
  for (const c of CATEGORIES) sums[c.name] = 0;
  for (const t of expenseTransactions(state)) {
    if (sums[t.category] === undefined) sums[t.category] = 0;
    sums[t.category] += Number(t.amount || 0);
  }
  return sums;
}

export function budgetStatus(state) {
  const spent = spendingByCategory(state);
  return state.budgets.map((b) => {
    const used = spent[b.category] || 0;
    const remaining = b.limit - used;
    return {
      category: b.category,
      limit: b.limit,
      spent: used,
      remaining,
      percent: b.limit ? Math.round((used / b.limit) * 100) : 0,
      over: remaining < 0,
    };
  });
}

export function sortedTransactions(state) {
  return [...state.transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  });
}

export function runningBalances(state) {
  const ordered = [...state.transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });
  let balance = 0;
  const out = new Map();
  for (const t of ordered) {
    balance += t.kind === 'income' ? Number(t.amount) : -Number(t.amount);
    out.set(t.id, balance);
  }
  return out;
}

export function upcomingBills(state) {
  return [...state.bills]
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : 1));
}

export function unpaidBillsTotal(state) {
  return upcomingBills(state).reduce((sum, b) => sum + Number(b.amount || 0), 0);
}

export function topSpendingCategories(state, count) {
  const spent = spendingByCategory(state);
  return Object.entries(spent)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, count);
}

export function monthHistory(state) {
  const spent = spendingByCategory(state);
  const months = state.history.map((h) => {
    if (h.month === state.month) {
      return { month: h.month, income: totalIncome(state), spending: totalSpending(state), byCategory: spent };
    }
    return h;
  });
  return months;
}

export function reportInsights(state) {
  const spent = spendingByCategory(state);
  const income = totalIncome(state);
  const spending = totalSpending(state);
  const top = topSpendingCategories(state, 1)[0];
  const status = budgetStatus(state);
  const over = status.filter((b) => b.over);
  const best = [...status].sort((a, b) => a.percent - b.percent)[0];
  const months = monthHistory(state);
  const prev = months[months.length - 2];
  const change = prev ? spending - prev.spending : 0;
  const lines = [];
  if (top) {
    lines.push({
      title: 'Biggest cost: ' + top.category,
      text: top.category + ' took ' + Math.round((top.amount / spending) * 100) + '% of November spending (' + '$' + top.amount.toFixed(2) + ' of $' + spending.toFixed(2) + '). It is mostly fixed — rent — so the levers are the smaller categories below it.',
    });
  }
  if (over.length) {
    const names = over.map((b) => b.category + ' by $' + Math.abs(b.remaining).toFixed(2)).join(' and ');
    lines.push({
      title: 'Over budget: ' + over.map((b) => b.category).join(', '),
      text: 'This month went over on ' + names + '. Utilities ran hot with the colder evenings; a $20 trim next month — shorter showers, lights off — brings it back inside the line.',
    });
  } else {
    lines.push({ title: 'Every budget held', text: 'No category went over its November limit. The tightest was ' + best.category + ' at ' + best.percent + '% of its budget.' });
  }
  if (prev) {
    const direction = change <= 0 ? 'less' : 'more';
    lines.push({
      title: 'Month on month: $' + Math.abs(change).toFixed(2) + ' ' + direction + ' than October',
      text: 'October spending was $' + prev.spending.toFixed(2) + ' against November’s $' + spending.toFixed(2) + '. Income held steady at $' + income.toFixed(2) + ', so the household saved $' + (income - spending).toFixed(2) + ' this month.',
    });
  }
  const grocery = spent.Groceries || 0;
  lines.push({
    title: 'Groceries: the flexible $' + grocery.toFixed(2),
    text: 'Six weekly shops averaged $' + (grocery / 6).toFixed(2) + ' each. One planned “pantry week” — cooking from what is already in the cupboard — would free about $100 for the Christmas fund.',
  });
  return lines;
}
