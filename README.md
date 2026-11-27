# HearthLedger — Household Budget, Made Calm

HearthLedger is a calm, fully static household budget site for one fictional family — the Hartono household — working through November 2026 on a take-home income of $4,850. Every number on every page is calculated in the browser from a single data file, so the dashboard, the planner, the bills table and the goals always agree with each other. There are no accounts, no network requests and no tracking: open the page and the whole month is simply there, honest about the one category that went over (dining out, by $32) and clear about what is still safe to spend.

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/top234/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/top234/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

## Features

- **Dashboard** — income, spent so far, left to spend and savings rate at a glance; a canvas donut of spending by category with a full legend; every category with a spent-vs-planned bar (overspend flagged in red); the next three bills; goal progress; and a "safe to spend" card that divides the flexible money left by the days left in the month.
- **Budget Planner** — an editable plan: change any category's planned amount and the allocated total, the unallocated remainder and the allocation bar update live. Below it, a **50/30/20 calculator**: enter any income and see the Needs / Wants / Savings targets in dollars, compared bar-by-bar with this household's actual plan, including a plain note on how far needs sit from the 50% line.
- **Bills** — every recurring bill with its due date, amount and status (Paid, Auto-pay, Due today), the calculated monthly bills total, a "due in the next 7 days" card, and a heads-up that December's rent lands in 4 days.
- **Goals** — emergency fund, family trip and laptop cards with saved vs target, progress bars, monthly contributions and a projected completion month calculated from the numbers; a "+ Add $25" button tops a goal up live so you can watch the projection move.
- **Tips** — six practical, number-specific tips drawn from this month's actual data: capping the dining leak, a Friday round-up habit, bill smoothing, a 24-hour cart rule, a subscription audit and grocery list math.

## Run it locally

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser. The site is a hash-routed single-page app (`#/`, `#/budget`, `#/bills`, `#/goals`, `#/tips`) and needs no build step and no network access.

To assemble the make.fun hand-in (copies `app/` and `screenshots/` and writes `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
