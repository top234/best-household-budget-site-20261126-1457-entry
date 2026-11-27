// HearthLedger data — the single source of truth for the whole site.
//
// Every figure shown on any page is calculated from the constants in this
// file. Nothing in views.js or main.js hardcodes a total: change a number
// here and the dashboard, planner, bills and goals all move together.
// The household, people and amounts are fictional and original.

export const HOUSEHOLD = {
  name: 'the Hartono household',
  family: 'Hartono',
  monthLabel: 'November 2026',
  monthShort: 'Nov',
  year: 2026,
  monthIndex: 10, // November, 0-based
  todayDay: 27,
  daysInMonth: 30,
  currency: 'USD',
};

export const INCOME = {
  total: 4850,
  sources: [
    { label: 'Salary — Dimas', amount: 3150, note: 'Paid on the 25th' },
    { label: 'Salary — Sari', amount: 1700, note: 'Paid on the 1st' },
  ],
};

// Planned amounts sum exactly to take-home pay: every dollar has a job.
// group is one of 'needs', 'wants', 'savings' (used by the 50/30/20 check).
export const CATEGORIES = [
  { name: 'Housing', group: 'needs', planned: 1450, spent: 1450, note: 'Rent, paid on the 1st — never late in 3 years.' },
  { name: 'Groceries', group: 'needs', planned: 620, spent: 486, note: 'Weekly shop at the market plus a midweek top-up.' },
  { name: 'Utilities', group: 'needs', planned: 215, spent: 187, note: 'Electricity, water and gas for the house.' },
  { name: 'Transport', group: 'needs', planned: 280, spent: 231, note: 'Fuel, tolls and the school run.' },
  { name: 'Kids & School', group: 'needs', planned: 240, spent: 198, note: 'School fees, books and activities for two kids.' },
  { name: 'Health', group: 'needs', planned: 150, spent: 96, note: 'Pharmacy and a dental check-up this month.' },
  { name: 'Subscriptions', group: 'needs', planned: 65, spent: 64, note: 'Streaming, cloud storage, music and one news app.' },
  { name: 'Dining Out', group: 'wants', planned: 180, spent: 212, note: 'The one leak this month: two unplanned family dinners.' },
  { name: 'Fun & Leisure', group: 'wants', planned: 160, spent: 88, note: 'Cinema, games and weekend outings.' },
  { name: 'Home & Repairs', group: 'wants', planned: 140, spent: 35, note: 'A tap washer and light bulbs — a quiet month.' },
  { name: 'Savings & Goals', group: 'savings', planned: 1350, spent: 900, note: 'Moved to goals on payday; the rest lands on the 30th.' },
];

// Status is one of 'Paid', 'Auto-pay', 'Due today'.
export const BILLS = [
  { name: 'Rent', amount: 1450, dueDay: 1, status: 'Paid', note: 'To the landlord, standing order.' },
  { name: 'Electricity', amount: 96, dueDay: 12, status: 'Paid', note: 'Actual bill; the year swung between $74 and $121.' },
  { name: 'Water', amount: 38, dueDay: 15, status: 'Paid', note: 'Steady all year.' },
  { name: 'Internet', amount: 59, dueDay: 18, status: 'Auto-pay', note: 'Fibre plan, card on file.' },
  { name: 'Phone', amount: 45, dueDay: 21, status: 'Paid', note: 'Two lines on one family plan.' },
  { name: 'Home insurance', amount: 132, dueDay: 25, status: 'Auto-pay', note: 'Monthly slice of the annual policy.' },
  { name: 'Streaming', amount: 18, dueDay: 27, status: 'Due today', note: 'Renews tonight — the one to watch.' },
];

// The next big bill after this month, shown on the bills page.
export const NEXT_BILL = { name: 'Rent — December', amount: 1450, dueLabel: 'Dec 1', daysAway: 4 };

// Projection months are calculated from these numbers in views.js:
// months = ceil((target - saved) / monthly), counted from December 2026.
export const GOALS = [
  { id: 'emergency', name: 'Emergency Fund', saved: 6200, target: 10000, monthly: 400, note: 'Six months of essentials, kept in a separate savings account. The Friday $25 round-up lands here too.' },
  { id: 'trip', name: 'Family Trip to Yogyakarta', saved: 1150, target: 2400, monthly: 250, note: 'Train tickets, five nights near Malioboro and a batik workshop for the kids.' },
  { id: 'laptop', name: 'New Laptop', saved: 420, target: 900, monthly: 120, note: 'For Sari\u2019s freelance work — the current one is six years old and loud.' },
];

export const TIPS = [
  {
    title: 'Cap the dining leak first',
    body: 'Dining Out is $32 over plan ($212 against $180) — the only red line this month. The household rule from December: home cooking on weeknights, with a $10-a-day kitchen budget for extras, keeps eating well without the two unplanned dinners that caused the overrun.',
  },
  {
    title: 'Friday $25 round-up',
    body: 'Every Friday, move $25 from the main account straight into the Emergency Fund. It is small enough not to be felt, and 52 Fridays make $1,300 a year — a third of the $3,800 still to go — without touching the $400 monthly contribution.',
  },
  {
    title: 'Smooth the electricity bill',
    body: 'Electricity swung between $74 and $121 this year, which makes some months feel tighter than they are. Paying a flat $96 — this month\u2019s actual bill and roughly the yearly average — every month turns a spiky bill into a calm one, with a small credit built up by winter.',
  },
  {
    title: 'The 24-hour cart rule',
    body: 'Fun & Leisure has $72 left of its $160 plan. Anything fun that costs more than $25 goes in the cart and waits 24 hours. Most of it gets deleted the next morning; what survives the wait is bought without guilt, inside the plan.',
  },
  {
    title: 'Audit the subscriptions',
    body: 'Subscriptions cost $64 this month — $768 a year, more than the whole New Laptop goal. Once a quarter, list every recurring charge and cancel anything nobody opened in 30 days. Last audit found a music app nobody in the house had used since August.',
  },
  {
    title: 'Grocery list math pays for trips',
    body: 'Groceries are $134 under plan ($486 of $620) because the list is written from the meal plan, not from appetite at the shelf. Sweeping that $134 into the Family Trip fund this month would bring Yogyakarta one month closer without earning a cent more.',
  },
];
