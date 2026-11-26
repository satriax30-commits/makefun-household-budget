// data.js — seed data and the local store for Hearth & Ledger.
// One household, one fixed month: November 2026. Every figure below is fixed
// seed data, so the site renders the same on every load until the household
// edits it. Nothing here reads the clock or rolls dice.

export const STORE_KEY = 'hearth-ledger-v1';
export const MONTH_LABEL = 'November 2026';
export const HOUSEHOLD_NAME = 'The Alvarez Family';

export const CATEGORIES = [
  { name: 'Housing', color: '#1e5c46' },
  { name: 'Groceries', color: '#7a9e3f' },
  { name: 'Utilities', color: '#4a6fa5' },
  { name: 'Transport', color: '#c98a2e' },
  { name: 'Dining Out', color: '#c96f3f' },
  { name: 'Entertainment', color: '#7d5a7a' },
  { name: 'Health', color: '#3e8e7e' },
  { name: 'Kids', color: '#b0526b' },
  { name: 'Clothing', color: '#5b7d8a' },
  { name: 'Household', color: '#8a6d3b' },
];

export function categoryColor(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#6b7280';
}

export function seedState() {
  return {
    month: MONTH_LABEL,
    household: HOUSEHOLD_NAME,
    income: [
      { label: 'Salary — Maya (teacher)', amount: 4200, day: 1 },
      { label: 'Freelance design — Leo', amount: 600, day: 15 },
    ],
    budgets: [
      { category: 'Housing', limit: 1450 },
      { category: 'Groceries', limit: 650 },
      { category: 'Utilities', limit: 210 },
      { category: 'Transport', limit: 180 },
      { category: 'Dining Out', limit: 220 },
      { category: 'Entertainment', limit: 120 },
      { category: 'Health', limit: 150 },
      { category: 'Kids', limit: 200 },
      { category: 'Clothing', limit: 100 },
      { category: 'Household', limit: 150 },
    ],
    transactions: [
      { id: 't01', date: '2026-11-01', desc: 'November rent', category: 'Housing', amount: 1450.00, kind: 'expense' },
      { id: 't02', date: '2026-11-01', desc: 'Salary — Maya', category: 'Income', amount: 4200.00, kind: 'income' },
      { id: 't03', date: '2026-11-02', desc: 'Monthly bus passes (2)', category: 'Transport', amount: 64.00, kind: 'expense' },
      { id: 't04', date: '2026-11-03', desc: 'Weekly shop — GreenMart', category: 'Groceries', amount: 132.40, kind: 'expense' },
      { id: 't05', date: '2026-11-04', desc: 'Fuel — Shell station', category: 'Transport', amount: 45.00, kind: 'expense' },
      { id: 't06', date: '2026-11-05', desc: 'Pizza night — Tony’s', category: 'Dining Out', amount: 28.40, kind: 'expense' },
      { id: 't07', date: '2026-11-06', desc: 'Electric bill — City Power', category: 'Utilities', amount: 86.40, kind: 'expense' },
      { id: 't08', date: '2026-11-06', desc: 'School supplies — Sofia', category: 'Kids', amount: 42.30, kind: 'expense' },
      { id: 't09', date: '2026-11-07', desc: 'Weekly shop — GreenMart', category: 'Groceries', amount: 96.75, kind: 'expense' },
      { id: 't10', date: '2026-11-07', desc: 'Cinema — family movie', category: 'Entertainment', amount: 32.00, kind: 'expense' },
      { id: 't11', date: '2026-11-08', desc: 'Lunch — Noodle House', category: 'Dining Out', amount: 46.80, kind: 'expense' },
      { id: 't12', date: '2026-11-08', desc: 'Cleaning supplies', category: 'Household', amount: 36.80, kind: 'expense' },
      { id: 't13', date: '2026-11-09', desc: 'Water bill', category: 'Utilities', amount: 42.10, kind: 'expense' },
      { id: 't14', date: '2026-11-09', desc: 'Pharmacy — cold medicine', category: 'Health', amount: 28.75, kind: 'expense' },
      { id: 't15', date: '2026-11-10', desc: 'Streaming subscription', category: 'Entertainment', amount: 15.49, kind: 'expense' },
      { id: 't16', date: '2026-11-11', desc: 'Weekly shop — GreenMart', category: 'Groceries', amount: 118.20, kind: 'expense' },
      { id: 't17', date: '2026-11-12', desc: 'Internet — FiberLink', category: 'Utilities', amount: 59.99, kind: 'expense' },
      { id: 't18', date: '2026-11-12', desc: 'Soccer club fee — Mateo', category: 'Kids', amount: 60.00, kind: 'expense' },
      { id: 't19', date: '2026-11-13', desc: 'Takeaway — Burger Joint', category: 'Dining Out', amount: 19.95, kind: 'expense' },
      { id: 't20', date: '2026-11-14', desc: 'Fuel — Shell station', category: 'Transport', amount: 38.50, kind: 'expense' },
      { id: 't21', date: '2026-11-15', desc: 'Freelance design — Leo', category: 'Income', amount: 600.00, kind: 'income' },
      { id: 't22', date: '2026-11-15', desc: 'Weekly shop — GreenMart', category: 'Groceries', amount: 87.50, kind: 'expense' },
      { id: 't23', date: '2026-11-15', desc: 'Winter coats — kids', category: 'Clothing', amount: 54.20, kind: 'expense' },
      { id: 't24', date: '2026-11-16', desc: 'Board game — Family Night', category: 'Entertainment', amount: 24.99, kind: 'expense' },
      { id: 't25', date: '2026-11-17', desc: 'Dinner — Riverside Grill', category: 'Dining Out', amount: 58.30, kind: 'expense' },
      { id: 't26', date: '2026-11-17', desc: 'Light bulbs & tools', category: 'Household', amount: 27.45, kind: 'expense' },
      { id: 't27', date: '2026-11-18', desc: 'Gas bill', category: 'Utilities', amount: 38.25, kind: 'expense' },
      { id: 't28', date: '2026-11-19', desc: 'Weekly shop — GreenMart', category: 'Groceries', amount: 104.90, kind: 'expense' },
      { id: 't29', date: '2026-11-19', desc: 'Story books — Sofia', category: 'Kids', amount: 18.95, kind: 'expense' },
      { id: 't30', date: '2026-11-20', desc: 'Parking — downtown', category: 'Transport', amount: 12.00, kind: 'expense' },
      { id: 't31', date: '2026-11-21', desc: 'Dentist copay — Leo', category: 'Health', amount: 75.00, kind: 'expense' },
      { id: 't32', date: '2026-11-22', desc: 'Sunday brunch — Café Luna', category: 'Dining Out', amount: 34.60, kind: 'expense' },
      { id: 't33', date: '2026-11-23', desc: 'Weekly shop — GreenMart', category: 'Groceries', amount: 76.30, kind: 'expense' },
      { id: 't34', date: '2026-11-24', desc: 'Sweater — Maya', category: 'Clothing', amount: 31.40, kind: 'expense' },
      { id: 't35', date: '2026-11-25', desc: 'Tacos — food truck', category: 'Dining Out', amount: 22.15, kind: 'expense' },
    ],
    bills: [
      { id: 'b1', name: 'Rent', amount: 1450.00, due: '2026-12-01', paid: false, recurring: 'Monthly' },
      { id: 'b2', name: 'Phone — family plan', amount: 78.00, due: '2026-11-27', paid: false, recurring: 'Monthly' },
      { id: 'b3', name: 'Electric — City Power', amount: 86.40, due: '2026-11-28', paid: false, recurring: 'Monthly' },
      { id: 'b4', name: 'Gym membership', amount: 29.00, due: '2026-12-03', paid: false, recurring: 'Monthly' },
      { id: 'b5', name: 'Water', amount: 42.10, due: '2026-12-05', paid: false, recurring: 'Monthly' },
      { id: 'b6', name: 'Home insurance', amount: 132.00, due: '2026-12-10', paid: false, recurring: 'Monthly' },
      { id: 'b7', name: 'Internet — FiberLink', amount: 59.99, due: '2026-12-12', paid: false, recurring: 'Monthly' },
      { id: 'b8', name: 'Streaming', amount: 15.49, due: '2026-12-10', paid: false, recurring: 'Monthly' },
      { id: 'b9', name: 'Internet — FiberLink', amount: 59.99, due: '2026-11-12', paid: true, recurring: 'Monthly' },
      { id: 'b10', name: 'Water', amount: 42.10, due: '2026-11-09', paid: true, recurring: 'Monthly' },
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4150, note: 'Six months of rent, for the what-ifs.' },
      { id: 'g2', name: 'Family vacation — coast trip', target: 2400, saved: 950, note: 'A week by the sea next summer.' },
      { id: 'g3', name: 'New car down payment', target: 8000, saved: 1200, note: 'Replace the old sedan before winter.' },
      { id: 'g4', name: 'Christmas fund', target: 600, saved: 420, note: 'Gifts for the kids and both grandmas.' },
    ],
    history: [
      { month: 'September 2026', income: 4800, spending: 3284.10, byCategory: { Housing: 1450, Groceries: 588.20, Utilities: 198.45, Transport: 172.30, 'Dining Out': 246.75, Entertainment: 96.40, Health: 88.00, Kids: 164.50, Clothing: 142.80, Household: 136.70 } },
      { month: 'October 2026', income: 4950, spending: 3562.55, byCategory: { Housing: 1450, Groceries: 641.35, Utilities: 224.60, Transport: 191.20, 'Dining Out': 268.40, Entertainment: 141.25, Health: 132.50, Kids: 188.75, Clothing: 96.40, Household: 228.10 } },
      { month: 'November 2026', income: 4800, spending: 0, byCategory: {} },
    ],
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed;
    }
  } catch {
    // Corrupt or unavailable storage: fall back to the seed.
  }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function nextId(state, prefix) {
  let n = 1;
  const taken = new Set([
    ...state.transactions.map((t) => t.id),
    ...state.bills.map((b) => b.id),
    ...state.goals.map((g) => g.id),
  ]);
  while (taken.has(prefix + String(n).padStart(2, '0'))) n += 1;
  return prefix + String(n).padStart(2, '0');
}
