// HearthLedger app — hash router and page interactivity.
//
// Routes: #/ dashboard, #/budget planner + calculator, #/bills, #/goals,
// #/tips. Everything is rendered from views.js into <main id="app">, and
// interactive listeners are attached after each render. The only state
// kept between pages is the goals top-up map below (in memory only).

import { CATEGORIES, INCOME } from './data.js';
import { drawDonut, colorFor } from './charts.js';
import {
  viewDashboard,
  viewBudget,
  viewBills,
  viewGoals,
  viewTips,
  goalCardHTML,
  money,
  pct,
} from './views.js';
import { GOALS } from './data.js';

// Extra dollars added to each goal with the "+ Add $25" button, by goal id.
// Deliberately module-level so topping up, visiting another page and coming
// back keeps the new totals.
const goalExtra = {};

const app = document.getElementById('app');

const ROUTES = {
  '/': { view: viewDashboard, nav: 'dashboard' },
  '/budget': { view: viewBudget, nav: 'budget' },
  '/bills': { view: viewBills, nav: 'bills' },
  '/goals': { view: () => viewGoals(goalExtra), nav: 'goals' },
  '/tips': { view: viewTips, nav: 'tips' },
};

function currentPath() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/';
}

function markNav(navKey) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.getAttribute('data-nav') === navKey) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// ------------------------------------------------------------- dashboard

function initDashboard() {
  const canvas = document.getElementById('donut');
  if (!canvas) return;
  const slices = CATEGORIES.map((c, i) => ({ label: c.name, value: c.spent, color: colorFor(i) }));
  const total = slices.reduce((s, x) => s + x.value, 0);
  drawDonut(canvas, slices, [money(total), 'spent in November']);
}

// ------------------------------------------------------------- budget page

function plannedValues() {
  // Read the planner inputs; fall back to data.js if an input is missing.
  return CATEGORIES.map((c, i) => {
    const input = document.querySelector(`.planner-input[data-index="${i}"]`);
    const v = input ? Number(input.value) : NaN;
    return Number.isFinite(v) && v >= 0 ? v : c.planned;
  });
}

function refreshPlanner() {
  const values = plannedValues();
  const total = values.reduce((s, v) => s + v, 0);
  const unallocated = INCOME.total - total;

  const totalEl = document.getElementById('plan-total');
  if (totalEl) totalEl.textContent = money(total);
  const diffTotalEl = document.getElementById('plan-diff-total');
  if (diffTotalEl) {
    const spentTotal = CATEGORIES.reduce((s, c) => s + c.spent, 0);
    diffTotalEl.textContent = money(total - spentTotal);
  }
  values.forEach((v, i) => {
    const cell = document.querySelector(`[data-diff="${i}"]`);
    if (cell) cell.textContent = money(v - CATEGORIES[i].spent);
  });

  const unEl = document.getElementById('plan-unallocated');
  if (unEl) unEl.textContent = money(unallocated);
  const status = document.getElementById('plan-status');
  if (status) {
    status.classList.toggle('plan-over', unallocated < 0);
    status.classList.toggle('plan-exact', unallocated === 0);
  }

  // Allocation bar segments follow the group shares of income.
  const groups = { needs: 0, wants: 0, savings: 0 };
  values.forEach((v, i) => { groups[CATEGORIES[i].group] += v; });
  for (const g of Object.keys(groups)) {
    const seg = document.querySelector(`[data-seg="${g}"]`);
    if (seg) {
      seg.style.width = Math.min(100, pct(groups[g], INCOME.total)).toFixed(1) + '%';
      const label = g === 'needs' ? 'Needs' : g === 'wants' ? 'Wants' : 'Savings';
      seg.querySelector('span').textContent = `${label} ${money(groups[g])}`;
    }
  }
}

function refreshCalc() {
  const input = document.getElementById('calc-income');
  if (!input) return;
  const income = Number(input.value);
  const safeIncome = Number.isFinite(income) && income > 0 ? income : 0;
  const targets = { needs: safeIncome * 0.5, wants: safeIncome * 0.3, savings: safeIncome * 0.2 };
  const groups = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) groups[c.group] += c.planned;

  for (const g of Object.keys(targets)) {
    const el = document.getElementById('calc-' + g);
    if (el) el.textContent = money(targets[g]);
    const bar = document.querySelector(`[data-target-bar="${g}"]`);
    if (bar) bar.style.width = (g === 'needs' ? 50 : g === 'wants' ? 30 : 20) + '%';
  }

  const note = document.getElementById('calc-note');
  if (note) {
    const diff = groups.needs - targets.needs;
    if (safeIncome === 0) {
      note.textContent = 'Enter an income above $0 to see the targets.';
    } else if (diff > 0) {
      note.textContent = `This plan's needs (${money(groups.needs)}) sit ${money(diff)} above the 50% target for that income — almost all of it is the ${money(1450)} rent. That is common in high-rent cities; the household answers it by holding wants to ${money(groups.wants)} and keeping savings at ${money(groups.savings)}, well above the 20% line.`;
    } else if (diff < 0) {
      note.textContent = `This plan's needs (${money(groups.needs)}) sit ${money(-diff)} below the 50% target for that income — comfortable headroom.`;
    } else {
      note.textContent = `This plan's needs (${money(groups.needs)}) land exactly on the 50% target for that income.`;
    }
  }
}

function initBudget() {
  document.querySelectorAll('.planner-input').forEach((input) => {
    input.addEventListener('input', refreshPlanner);
  });
  const calc = document.getElementById('calc-income');
  if (calc) calc.addEventListener('input', refreshCalc);
  refreshPlanner();
  refreshCalc();
}

// ------------------------------------------------------------- goals page

function initGoals() {
  document.querySelectorAll('[data-add-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-add-goal');
      const goal = GOALS.find((g) => g.id === id);
      if (!goal) return;
      goalExtra[id] = (goalExtra[id] || 0) + 25;
      const card = document.querySelector(`[data-goal-card="${id}"]`);
      if (card) {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = goalCardHTML(goal, goal.saved + goalExtra[id]);
        const fresh = wrapper.firstElementChild;
        card.replaceWith(fresh);
        initGoals(); // rebind the new button
        const newBtn = document.querySelector(`[data-add-goal="${id}"]`);
        if (newBtn) newBtn.focus();
      }
    });
  });
}

// ------------------------------------------------------------- router

function render() {
  const path = currentPath();
  const route = ROUTES[path];
  app.innerHTML = route.view();
  markNav(route.nav);
  if (path === '/') initDashboard();
  if (path === '/budget') initBudget();
  if (path === '/goals') initGoals();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
