# makefun-household-budget

[![make.fun](https://make.fun/badge/competition/best-household-budget-site-20261126-1457)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/satriax30-commits/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/satriax30-commits/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a household budget site for one family — the Alvarez household, November 2026 — that runs entirely offline from static files. No accounts, no tracking, no network: the whole budget lives in the page and is saved on the device with localStorage.

Income is $4,800 a month (salary $4,200 + freelance $600). The site tracks where every dollar goes across six working pages, all reached from the top navigation:

- **Dashboard** — month summary cards (income, spending, saved, budget left), a spending-by-category donut chart, the budgets closest to their line, recent transactions and upcoming bills.
- **Transactions** — the full list with search, category and type filters, a running balance, and add / edit / delete.
- **Budgets** — ten monthly envelopes ($3,430 planned) with progress bars, over/under figures and editable limits.
- **Bills & recurring** — upcoming bills with due dates, mark-paid, and an add-bill form; paid bills listed separately.
- **Goals** — four savings goals (emergency fund, vacation, car, Christmas) with progress and add-funds.
- **Reports** — a three-month income-vs-spending bar chart, category breakdown, top spending and insights written from the real computed numbers.

## Run it

Serve `app/` with any static server and open `index.html` — for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 in desktop Chrome or on a phone. Everything works offline; the demo data resets from the Dashboard.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later, standard library only, no network. The program copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kssgyf66&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
