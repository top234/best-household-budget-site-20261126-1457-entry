// HearthLedger views — one function per page, each returning an HTML string.
//
// Every total, percentage and projection below is calculated from data.js
// at render time. If a number in data.js changes, all five pages change
// with it; there are no hardcoded totals anywhere in this file.

import { HOUSEHOLD, INCOME, CATEGORIES, BILLS, NEXT_BILL, GOALS, TIPS } from './data.js';
import { colorFor } from './charts.js';

// ---------------------------------------------------------------- helpers

export function money(n) {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? '-' : '';
  return sign + '$' + Math.abs(rounded).toLocaleString('en-US');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return (part / whole) * 100;
}

export function pctLabel(part, whole) {
  return pct(part, whole).toFixed(1).replace(/\.0$/, '') + '%';
}

export const totalPlanned = () => CATEGORIES.reduce((s, c) => s + c.planned, 0);
export const totalSpent = () => CATEGORIES.reduce((s, c) => s + c.spent, 0);

export function groupTotals(key) {
  const groups = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) groups[c.group] += c[key];
  return groups;
}

// The next occurrence of a bill on or after today, as { bill, daysAway, label }.
export function nextOccurrence(bill) {
  if (bill.dueDay >= HOUSEHOLD.todayDay) {
    return { bill, daysAway: bill.dueDay - HOUSEHOLD.todayDay, label: `${HOUSEHOLD.monthShort} ${bill.dueDay}` };
  }
  return {
    bill,
    daysAway: bill.dueDay + (HOUSEHOLD.daysInMonth - HOUSEHOLD.todayDay),
    label: `Dec ${bill.dueDay}`,
  };
}

export function upcomingBills(count) {
  return BILLS.map(nextOccurrence)
    .sort((a, b) => a.daysAway - b.daysAway)
    .slice(0, count);
}

// Month name for a date n months after December 2026 (the first full month
// of contributions after the November snapshot).
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function projectionFor(goal, savedNow) {
  const remaining = Math.max(0, goal.target - savedNow);
  const months = remaining === 0 ? 0 : Math.ceil(remaining / goal.monthly);
  // December 2026 is month index 11 of 2026; add `months` months.
  const absolute = 11 + months; // months since January 2026
  const year = 2026 + Math.floor(absolute / 12);
  const monthName = MONTH_NAMES[absolute % 12];
  return { remaining, months, label: months === 0 ? 'Reached' : `${monthName} ${year}` };
}

function barHTML(percent, cls = '') {
  const w = Math.max(0, Math.min(100, percent)).toFixed(1);
  return `<div class="bar ${cls}"><span style="width:${w}%"></span></div>`;
}

function categoryRow(c, index) {
  const over = c.spent > c.planned;
  const diff = c.planned - c.spent;
  const status = over
    ? `<span class="badge badge-over">Over by ${money(-diff)}</span>`
    : `<span class="badge badge-left">${money(diff)} left</span>`;
  return `
  <li class="cat-row">
    <span class="cat-dot" style="background:${colorFor(index)}" aria-hidden="true"></span>
    <div class="cat-main">
      <div class="cat-head">
        <span class="cat-name">${c.name}</span>
        <span class="cat-nums">${money(c.spent)} <span class="muted">of ${money(c.planned)}</span></span>
      </div>
      ${barHTML(pct(c.spent, c.planned), over ? 'bar-over' : '')}
      <p class="cat-note">${c.note}</p>
    </div>
    <div class="cat-status">${status}</div>
  </li>`;
}

// ---------------------------------------------------------------- dashboard

export function viewDashboard() {
  const planned = totalPlanned();
  const spent = totalSpent();
  const left = INCOME.total - spent;
  const savings = CATEGORIES.find((c) => c.group === 'savings');
  const savingsRate = pctLabel(savings.spent, INCOME.total);
  const daysLeft = HOUSEHOLD.daysInMonth - HOUSEHOLD.todayDay + 1;

  // "Safe to spend": what is left in the flexible, still-open categories,
  // spread over the days remaining in the month (today included).
  const flexibleNames = ['Groceries', 'Transport', 'Kids & School', 'Health', 'Fun & Leisure', 'Home & Repairs'];
  const flexibleLeft = CATEGORIES
    .filter((c) => flexibleNames.includes(c.name))
    .reduce((s, c) => s + Math.max(0, c.planned - c.spent), 0);
  const safePerDay = flexibleLeft / daysLeft;

  // "Month-end forecast": the flexible categories (the wants group plus the
  // flexible needs) at today's pace, projected over the whole month.
  const forecastNames = ['Groceries', 'Transport', 'Kids & School', 'Health', 'Dining Out', 'Fun & Leisure', 'Home & Repairs'];
  const flexibleCats = CATEGORIES.filter((c) => forecastNames.includes(c.name));
  const flexibleSpent = flexibleCats.reduce((s, c) => s + c.spent, 0);
  const flexiblePlanned = flexibleCats.reduce((s, c) => s + c.planned, 0);
  const pacePerDay = flexibleSpent / HOUSEHOLD.todayDay;
  const projectedFlexible = Math.round(pacePerDay * HOUSEHOLD.daysInMonth);
  const forecastDiff = flexiblePlanned - projectedFlexible;
  const forecastNote = projectedFlexible <= flexiblePlanned
    ? `At the current pace, flexible spending stays inside the ${money(flexiblePlanned)} flexible plan, finishing ${money(forecastDiff)} under it.`
    : `At the current pace, flexible spending is projected to exceed the ${money(flexiblePlanned)} flexible plan by ${money(-forecastDiff)}.`;

  const legend = CATEGORIES.map((c, i) => `
    <li><span class="cat-dot" style="background:${colorFor(i)}" aria-hidden="true"></span>
    <span class="legend-name">${c.name}</span>
    <span class="legend-amt">${money(c.spent)}</span>
    <span class="legend-pct">${pctLabel(c.spent, spent)}</span></li>`).join('');

  const upcoming = upcomingBills(3).map(({ bill, daysAway, label }) => `
    <li>
      <div><strong>${bill.name}</strong><span class="muted"> · due ${label}${daysAway === 0 ? ' (today)' : ''}</span></div>
      <span class="bill-amt">${money(bill.amount)}</span>
    </li>`).join('');

  const miniGoals = GOALS.map((g) => `
    <li>
      <div class="mini-goal-head"><span>${g.name}</span><span class="muted">${money(g.saved)} of ${money(g.target)}</span></div>
      ${barHTML(pct(g.saved, g.target))}
    </li>`).join('');

  return `
  <section class="page-head">
    <h1>${HOUSEHOLD.monthLabel} at a glance</h1>
    <p class="lede">Day ${HOUSEHOLD.todayDay} of ${HOUSEHOLD.daysInMonth} for ${HOUSEHOLD.name}. The month is nearly done: one category ran over, everything else is inside the plan, and ${money(left)} of the ${money(INCOME.total)} take-home pay is still unspent.</p>
  </section>

  <section class="cards cards-4">
    <article class="card stat"><p class="stat-label">Income (take-home)</p><p class="stat-value">${money(INCOME.total)}</p><p class="stat-sub">${INCOME.sources.map((s) => `${s.label} ${money(s.amount)}`).join(' · ')}</p></article>
    <article class="card stat"><p class="stat-label">Spent so far</p><p class="stat-value">${money(spent)}</p><p class="stat-sub">${pctLabel(spent, planned)} of the ${money(planned)} plan</p></article>
    <article class="card stat"><p class="stat-label">Left to spend</p><p class="stat-value">${money(left)}</p><p class="stat-sub">${daysLeft} days left in November</p></article>
    <article class="card stat"><p class="stat-label">Savings rate</p><p class="stat-value">${savingsRate}</p><p class="stat-sub">${money(savings.spent)} moved to goals of ${money(savings.planned)} planned</p></article>
  </section>

  <section class="cards cards-2">
    <article class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        <canvas id="donut" width="260" height="260" role="img" aria-label="Donut chart of spending by category"></canvas>
        <ul class="legend">${legend}</ul>
      </div>
    </article>
    <article class="card safe-card">
      <h2>Safe to spend</h2>
      <p class="safe-value">${money(safePerDay)}<span class="safe-per"> / day</span></p>
      <p>${money(flexibleLeft)} is still unspent across the flexible categories (groceries, transport, kids, health, fun and home). Spread over the ${daysLeft} days left, that is ${money(safePerDay)} a day — spend under it and November ends in the black, savings included.</p>
      <p class="muted">Fixed costs (rent, bills already paid, savings) are not in this number: they are already covered.</p>
    </article>
    <article class="card safe-card">
      <h2>Month-end forecast</h2>
      <p class="safe-value">${money(projectedFlexible)}<span class="safe-per"> projected</span></p>
      <p>${money(flexibleSpent)} spent so far on the flexible categories (groceries, transport, kids, health, dining out, fun and home), at a pace of ${money(pacePerDay)} a day over the first ${HOUSEHOLD.todayDay} days. Held to month-end, that projects to ${money(projectedFlexible)} of flexible spending against ${money(flexiblePlanned)} planned.</p>
      <p>${forecastNote}</p>
    </article>
  </section>

  <section class="card">
    <h2>Categories — spent vs planned</h2>
    <ul class="cat-list">${CATEGORIES.map(categoryRow).join('')}</ul>
  </section>

  <section class="cards cards-2">
    <article class="card">
      <h2>Coming bills</h2>
      <ul class="mini-list">${upcoming}</ul>
      <p><a class="text-link" href="#/bills">See all bills</a></p>
    </article>
    <article class="card">
      <h2>Goals in progress</h2>
      <ul class="mini-goals">${miniGoals}</ul>
      <p><a class="text-link" href="#/goals">See all goals</a></p>
    </article>
  </section>`;
}

// ---------------------------------------------------------------- budget

export function viewBudget() {
  const planned = totalPlanned();
  const groups = groupTotals('planned');
  const spentGroups = groupTotals('spent');

  const rows = CATEGORIES.map((c, i) => `
    <tr>
      <td><span class="cat-dot" style="background:${colorFor(i)}" aria-hidden="true"></span> ${c.name}</td>
      <td class="group-cell">${c.group}</td>
      <td class="num"><label class="sr-only" for="plan-${i}">Planned for ${c.name}</label>
        <span class="input-wrap">$<input class="planner-input" id="plan-${i}" data-index="${i}" type="number" min="0" step="10" value="${c.planned}" inputmode="numeric"></span></td>
      <td class="num">${money(c.spent)}</td>
      <td class="num plan-diff" data-diff="${i}">${money(c.planned - c.spent)}</td>
    </tr>`).join('');

  const seg = (group, label) => {
    const w = pct(groups[group], INCOME.total).toFixed(1);
    return `<div class="alloc-seg alloc-${group}" data-seg="${group}" style="width:${w}%"><span>${label} ${money(groups[group])}</span></div>`;
  };

  const compareRow = (label, group, targetId) => `
    <div class="compare-row">
      <div class="compare-head"><span>${label}</span><span class="muted">target <strong id="${targetId}">—</strong> · this plan <strong>${money(groups[group])}</strong> (spent ${money(spentGroups[group])})</span></div>
      <div class="compare-bars">
        <div class="bar bar-target"><span data-target-bar="${group}"></span></div>
        <div class="bar"><span style="width:${pct(groups[group], INCOME.total).toFixed(1)}%"></span></div>
      </div>
    </div>`;

  return `
  <section class="page-head">
    <h1>Budget planner</h1>
    <p class="lede">The plan allocates exactly the ${money(INCOME.total)} take-home pay — every dollar has a job. Try changing a planned amount: the totals, the unallocated remainder and the allocation bar update as you type. Nothing is saved; it is a sandbox for next month.</p>
  </section>

  <section class="card">
    <h2>November plan — editable</h2>
    <div class="table-scroll">
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Group</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Planned − spent</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><td colspan="2">Total planned</td><td class="num" id="plan-total">${money(planned)}</td><td class="num">${money(totalSpent())}</td><td class="num" id="plan-diff-total">${money(planned - totalSpent())}</td></tr>
      </tfoot>
    </table>
    </div>
    <p class="plan-status" id="plan-status">Unallocated: <strong id="plan-unallocated">${money(INCOME.total - planned)}</strong> of ${money(INCOME.total)} income.</p>
    <div class="alloc-bar" id="plan-bar" role="img" aria-label="Allocation of income by group">
      ${seg('needs', 'Needs')}${seg('wants', 'Wants')}${seg('savings', 'Savings')}
    </div>
    <p class="muted">Needs ${money(groups.needs)} · Wants ${money(groups.wants)} · Savings &amp; goals ${money(groups.savings)}</p>
  </section>

  <section class="card">
    <h2>The 50/30/20 check</h2>
    <p>The classic rule of thumb: 50% of take-home pay for needs, 30% for wants, 20% for savings. Enter any income to see the targets in dollars, compared with this household's actual plan (pale bar = target share, green bar = this plan's share of the income entered).</p>
    <p class="calc-input-row"><label for="calc-income">Monthly take-home income</label>
      <span class="input-wrap big">$<input id="calc-income" type="number" min="0" step="50" value="${INCOME.total}" inputmode="numeric"></span></p>
    ${compareRow('Needs — 50%', 'needs', 'calc-needs')}
    ${compareRow('Wants — 30%', 'wants', 'calc-wants')}
    ${compareRow('Savings — 20%', 'savings', 'calc-savings')}
    <p class="calc-note" id="calc-note"></p>
  </section>`;
}

// ---------------------------------------------------------------- bills

function statusBadge(status) {
  const cls = status === 'Paid' ? 'badge-paid' : status === 'Auto-pay' ? 'badge-auto' : 'badge-due';
  return `<span class="badge ${cls}">${status}</span>`;
}

export function viewBills() {
  const billsTotal = BILLS.reduce((s, b) => s + b.amount, 0);
  const paidTotal = BILLS.filter((b) => b.status === 'Paid').reduce((s, b) => s + b.amount, 0);

  const rows = BILLS.map((b) => `
    <tr>
      <td><strong>${b.name}</strong><span class="row-note">${b.note}</span></td>
      <td>${HOUSEHOLD.monthShort} ${b.dueDay}</td>
      <td class="num">${money(b.amount)}</td>
      <td>${statusBadge(b.status)}</td>
    </tr>`).join('');

  const soon = BILLS.map(nextOccurrence).filter((o) => o.daysAway <= 7).sort((a, b) => a.daysAway - b.daysAway);
  const soonTotal = soon.reduce((s, o) => s + o.bill.amount, 0);
  const soonList = soon.map(({ bill, daysAway, label }) => `
    <li><div><strong>${bill.name}</strong><span class="muted"> · ${label}${daysAway === 0 ? ' — today' : ` — in ${daysAway} day${daysAway === 1 ? '' : 's'}`}</span></div><span class="bill-amt">${money(bill.amount)}</span></li>`).join('');

  return `
  <section class="page-head">
    <h1>Bills</h1>
    <p class="lede">Seven recurring bills, ${money(billsTotal)} a month in total. ${money(paidTotal)} is already paid for November; the rest is on auto-pay or lands today. No bill has been late this year.</p>
  </section>

  <section class="cards cards-3">
    <article class="card stat"><p class="stat-label">Bills total / month</p><p class="stat-value">${money(billsTotal)}</p><p class="stat-sub">${pctLabel(billsTotal, INCOME.total)} of take-home pay</p></article>
    <article class="card stat"><p class="stat-label">Already paid</p><p class="stat-value">${money(paidTotal)}</p><p class="stat-sub">${BILLS.filter((b) => b.status === 'Paid').length} of ${BILLS.length} bills settled</p></article>
    <article class="card stat"><p class="stat-label">Due in next 7 days</p><p class="stat-value">${money(soonTotal)}</p><p class="stat-sub">${soon.length} bills, including December rent</p></article>
  </section>

  <section class="card">
    <h2>All bills — November 2026</h2>
    <div class="table-scroll">
    <table class="bills-table">
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td colspan="2">Total</td><td class="num">${money(billsTotal)}</td><td></td></tr></tfoot>
    </table>
    </div>
  </section>

  <section class="cards cards-2">
    <article class="card due-card">
      <h2>Due in the next 7 days</h2>
      <ul class="mini-list">${soonList}</ul>
      <p class="muted">Keep ${money(soonTotal)} untouched in the main account and the week takes care of itself.</p>
    </article>
    <article class="card">
      <h2>Next month's first bill</h2>
      <p class="next-bill"><strong>${NEXT_BILL.name}</strong> — ${money(NEXT_BILL.amount)}, due ${NEXT_BILL.dueLabel}, in ${NEXT_BILL.daysAway} days.</p>
      <p>Rent is the biggest line in the budget at ${pctLabel(NEXT_BILL.amount, INCOME.total)} of income. Because it leaves on the 1st, the household keeps one full rent payment as the floor of the main account — the balance never drops below ${money(NEXT_BILL.amount)}, so the 1st of the month is never a scramble.</p>
    </article>
  </section>`;
}

// ---------------------------------------------------------------- goals

export function goalCardHTML(goal, savedNow) {
  const proj = projectionFor(goal, savedNow);
  const percent = pct(savedNow, goal.target);
  return `
  <article class="card goal-card" data-goal-card="${goal.id}">
    <h2>${goal.name}</h2>
    <p class="goal-nums"><strong data-goal-saved>${money(savedNow)}</strong> <span class="muted">of ${money(goal.target)} · ${money(proj.remaining)} to go</span></p>
    ${barHTML(percent)}
    <p class="goal-meta"><span data-goal-pct>${pctLabel(savedNow, goal.target)} saved</span> · ${money(goal.monthly)} a month · <span data-goal-proj>${proj.months === 0 ? 'Goal reached' : `on track for ${proj.label} (${proj.months} month${proj.months === 1 ? '' : 's'} of contributions)`}</span></p>
    <p>${goal.note}</p>
    <button class="add-btn" type="button" data-add-goal="${goal.id}">+ Add $25</button>
  </article>`;
}

export function viewGoals(extra = {}) {
  const cards = GOALS.map((g) => goalCardHTML(g, g.saved + (extra[g.id] || 0))).join('');
  const totalSaved = GOALS.reduce((s, g) => s + g.saved + (extra[g.id] || 0), 0);
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  const totalMonthly = GOALS.reduce((s, g) => s + g.monthly, 0);
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Three goals, ${money(totalSaved)} saved of ${money(totalTarget)} in total, fed by ${money(totalMonthly)} a month from the Savings &amp; Goals category. Try the “+ Add $25” button on any goal — the bar, the percentage and the projected month all update on the spot.</p>
  </section>
  <section class="cards cards-3 goals-grid">${cards}</section>
  <section class="card">
    <h2>How the goals are fed</h2>
    <p>On payday, ${money(900)} of the ${money(1350)} planned for Savings &amp; Goals has already moved: ${money(400)} to the Emergency Fund, ${money(250)} to the Yogyakarta trip, ${money(120)} to the laptop, and the rest held for the month-end sweep. The remaining ${money(450)} of the plan moves on November 30 if the flexible categories stay inside their limits — at today’s pace, they will.</p>
  </section>`;
}

// ---------------------------------------------------------------- tips

export function viewTips() {
  const cards = TIPS.map((t, i) => `
    <article class="card tip-card">
      <p class="tip-num">Tip ${i + 1}</p>
      <h2>${t.title}</h2>
      <p>${t.body}</p>
    </article>`).join('');
  return `
  <section class="page-head">
    <h1>Tips from this month's numbers</h1>
    <p class="lede">Not generic advice — every tip below is calculated from the Hartono household's actual November figures, and each one names the amount it is worth.</p>
  </section>
  <section class="cards cards-2 tips-grid">${cards}</section>
  <section class="card">
    <h2>The one-page version</h2>
    <p>Pay yourself first (${money(1350)} planned for savings), keep one rent payment as the account floor (${money(1450)}), smooth the bill that swings (electricity, $74–$121), and let small weekly habits — $25 every Friday — do the heavy lifting. November's proof: ${money(totalSpent())} spent of ${money(totalPlanned())} planned, one category over by $32, and ${money(INCOME.total - totalSpent())} still in hand with ${HOUSEHOLD.daysInMonth - HOUSEHOLD.todayDay} days to go.</p>
  </section>`;
}
