// js/state.js — Core State, Seed Data, RBAC, Forecasting, PIN Security & Supabase Cloud Sync

import {
  LOCATIONS, VENDORS, TEMP_CHECKS, CLEANING_TASKS,
  normStockUnit, cleanItemName, normalizeInventoryItem,
  localDateStr, addDays, dLabel, nowStamp, uid,
  KITCHEN_UNITS, UNIT_ALIASES, normUnit, convertCulinaryUnit,
  getFederalHoliday, getThirdFriday, serviceDaysBetween,
  showToast
} from './utils.js';

export const STORAGE_KEY = 'sa-butler-kms-v4';
export const SUPABASE_URL = 'https://vydclmlheskrvvtvemky.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_MpzBqpjpEl4l7G9mM_XEFg_H5u-xSTv';
const WK_MS = 604800000;

export const SEED_ITEMS = [
  ["Scalloped potatoes","Stockroom","boxes",11,11,"M"],["Crackers (individual)","Stockroom","cases",1.5,1.5,"M"],["Tuna fish","Stockroom","cans",6,6,"M"],["Tomato soup","Stockroom","cases",1,1,"M"],["Manwich","Stockroom","cans",2,2,"M"],["Ketchup (large)","Stockroom","bottles",2,2,"M"],["Mustard (large)","Stockroom","bottles",2,2,"M"],["Mustard packets","Stockroom","cases",1,1,"M"],["Italian dressing (individual)","Stockroom","cases",1,1,"M"],["Vegetable oil","Stockroom","bottles",23,23,"M"],
  ["Mixed fruit","Stockroom","cases",4.5,4.5,"M"],["Apricots","Stockroom","cases",1,1,"M"],["Chocolate pudding","Stockroom","cans",5,7,"M"],["Vanilla pudding","Stockroom","cans",6,7,"M"],["Butterscotch pudding","Stockroom","cans",1,2,"M"],["Kidney beans (small)","Stockroom","cases",7,7,"M"],["Mixed vegetables (small)","Stockroom","cases",4,4,"M"],["Corn (small)","Stockroom","cases",2.5,2.5,"M"],["Green beans (small)","Stockroom","cases",3,3,"M"],["Black beans (large)","Stockroom","cans",2,2,"M"],["Pork & beans (large)","Stockroom","cans",6,6,"M"],["Whole potatoes","Stockroom","cans",2,2,"M"],["Tomato sauce","Stockroom","cans",5,5,"M"],["Spaghetti sauce (small)","Stockroom","cans",15,15,"M"],["Spaghetti sauce (large)","Stockroom","cases",1,1,"M"],
  ["Penne pasta","Stockroom","bags",6,6,"M"],["Spaghetti","Stockroom","boxes",6,6,"M"],["Farfalle pasta","Stockroom","boxes",3,3,"M"],["Egg noodles","Stockroom","cases",1,1,"M"],["Macaroni","Stockroom","cases",2.5,2.5,"M"],["Mashed potatoes","Stockroom","cases",2,2,"M"],["BBQ sauce","Stockroom","jugs",1,1,"M"],["French dressing","Stockroom","jugs",1,1,"M"],["Honey French dressing","Stockroom","jugs",2,2,"M"],["Ranch","Stockroom","jugs",5,5,"M"],["Mayo","Stockroom","jugs",3,3,"M"],["Chicken gravy","Stockroom","cans",13,13,"M"],["Beef gravy","Stockroom","cases",1.5,1.5,"M"],["Sausage gravy","Stockroom","cans",3,3,"M"],["Cranberry sauce","Stockroom","cans",5,5,"M"],["Beef stew","Stockroom","cases",1,1,"M"],["Cheese sauce","Stockroom","cans",2,2,"M"],["Pears","Stockroom","cans",2,2,"M"],["Pineapple","Stockroom","cans",1,1,"M"],["Peaches (small)","Stockroom","cases",5,5.5,"M"],
  ["Chicken soup","Walk-in freezer","cases",1,2,"M"],["Omelets","Walk-in freezer","cases",1,1,"M"],["Sliced ham","Walk-in freezer","cases",0,1,"M"],["Green beans (frozen)","Walk-in freezer","bags",1,1,"M"],["Turkeys","Walk-in freezer","cases",3,3,"M"],["Hot dogs","Walk-in freezer","cases",5,5,"M"],["Whole chickens","Walk-in freezer","cases",1.5,1.5,"M"],["Cut-up chicken","Walk-in freezer","cases",1,1,"M"],["French fries","Walk-in freezer","cases",2,2,"M"],["Tater tots","Walk-in freezer","cases",0.5,1,"M"],["Pierogies","Walk-in freezer","cases",2,2,"M"],["Ground beef (hamburger)","Walk-in freezer","packs",5,5,"M"],["Hamburger patties","Walk-in freezer","cases",1,1,"M"],["Biscuits","Walk-in freezer","cases",2,2,"M"],["Breadsticks","Walk-in freezer","cases",2,2,"M"],["Chicken patties","Walk-in freezer","cases",2,2,"M"],["Chicken nuggets","Walk-in freezer","cases",0,2,"M"],["Fish sticks","Walk-in freezer","cases",1,2,"M"],["Meatballs","Walk-in freezer","cases",2,2,"M"],["Ravioli (cheese)","Walk-in freezer","cases",1,2,"M"],
  ["Block butter","Walk-in cooler","pieces",2,2,"W"],["Shredded cheese","Walk-in cooler","bags",3,4,"W"],["Parmesan cheese","Walk-in cooler","bags",2,2,"W"],["Feta cheese","Walk-in cooler","tubs",1,1,"W"],["Chopped garlic","Walk-in cooler","jars",4,4,"W"],["Vegetable stock","Walk-in cooler","jars",5,5,"W"],["Yogurt","Walk-in cooler","pieces",4,5,"W"],["Cottage cheese","Walk-in cooler","pieces",2,2,"W"],["Lemonade","Walk-in cooler","crates",2,2,"W"],["Iced tea","Walk-in cooler","crates",1,2,"W"],["Milk","Walk-in cooler","crates",1,2.5,"W"]
];

// Offline SHA-256 PIN Hashing
export const WEAK_PINS = ['0000','1111','2222','9999','1234','12345','123456','000000'];

export function sha256hex(str) {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const bytes = Array.from(new TextEncoder().encode(str));
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
  for (let s = 24; s >= 0; s -= 8) bytes.push((hi >>> s) & 255);
  for (let s = 24; s >= 0; s -= 8) bytes.push((lo >>> s) & 255);
  let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < bytes.length; i += 64) {
    const w = new Array(64);
    for (let t = 0; t < 16; t++) w[t] = ((bytes[i+4*t] << 24) | (bytes[i+4*t+1] << 16) | (bytes[i+4*t+2] << 8) | bytes[i+4*t+3]) >>> 0;
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t-15],7) ^ rotr(w[t-15],18) ^ (w[t-15] >>> 3);
      const s1 = rotr(w[t-2],17) ^ rotr(w[t-2],19) ^ (w[t-2] >>> 10);
      w[t] = (w[t-16] + s0 + w[t-7] + s1) >>> 0;
    }
    let [a,b,c,d,e,f,g,h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H = [(H[0]+a)>>>0,(H[1]+b)>>>0,(H[2]+c)>>>0,(H[3]+d)>>>0,(H[4]+e)>>>0,(H[5]+f)>>>0,(H[6]+g)>>>0,(H[7]+h)>>>0];
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
}

export function newSalt() {
  const a = new Uint8Array(12);
  (window.crypto || window.msCrypto).getRandomValues(a);
  return Array.from(a).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function hashPin(pin, salt) {
  let h = sha256hex(salt + '|' + String(pin));
  for (let i = 0; i < 2000; i++) h = sha256hex(h + salt + pin);
  return h;
}

export function makeUser(id, name, role, initials, pin, mustChange) {
  const salt = newSalt();
  return {
    id, name, role, initials,
    pin_hash: hashPin(pin, salt),
    pin_salt: salt,
    must_change_pin: !!mustChange,
    active: true,
    onboarding_completed: false,
    completed_training_ids: []
  };
}

export function verifyPin(u, pin) {
  if (!u || !u.pin_hash || !u.pin_salt) return false;
  return hashPin(pin, u.pin_salt) === u.pin_hash;
}

export function buildSeedInventory() {
  return SEED_ITEMS.map((r, i) => {
    const prefix = r[1] === 'Walk-in freezer' ? 'FRZ' : r[1] === 'Walk-in cooler' ? 'CLR' : 'STK';
    const u = normStockUnit(r[2]);
    return {
      id: 'item-' + i,
      sku: prefix + '-' + String(101 + i),
      name: cleanItemName(r[0]),
      location: r[1],
      category: r[5] === 'W' ? 'Dairy / Refrigerated' : r[1] === 'Walk-in freezer' ? 'Frozen' : 'Dry / Canned',
      unit: u,
      pack_label: u,
      units_per_pack: 1,
      on_hand: r[3],
      par: r[4],
      par_manual: false,
      par_learned: false,
      cadence: r[5],
      vendor: r[5] === 'W' ? 'Marberger / Produce' : 'Jordan Banana',
      unit_price: null,
      usage_log: [],
      discontinued: false
    };
  });
}

export function buildSeedRecipes() {
  return [
    {
      id: 'rec-spaghetti',
      name: 'Spaghetti & Meatballs with Marinara',
      category: 'Main Entree',
      base_servings: 65,
      prep_min: 20,
      cook_min: 35,
      allergens: ['wheat'],
      steps: [
        'Thaw frozen meatballs overnight in Walk-in cooler.',
        'Boil spaghetti until tender and drain well.',
        'Simmer spaghetti sauce with thawed meatballs to >=165°F.',
        'Hold on steam table >=135°F and serve with Daily Salad Bar & breadsticks.'
      ],
      ingredients: [
        { name: 'Spaghetti (dry)', qty: 8, unit: 'lbs', inv_id: 'item-26', stock_per_unit: 2, per100: 6.15 },
        { name: 'Spaghetti sauce', qty: 24, unit: 'cups', inv_id: 'item-24', stock_per_unit: 24, per100: 1.54 },
        { name: 'Chopped garlic', qty: 6, unit: 'tbsp', inv_id: 'item-69', stock_per_unit: 32, per100: 0.29 },
        { name: 'Meatballs', qty: 130, unit: 'pieces', inv_id: 'item-63', stock_per_unit: 130, per100: 1.54 },
        { name: 'Breadsticks', qty: 65, unit: 'pieces', inv_id: 'item-59', stock_per_unit: 65, per100: 1.54 }
      ]
    },
    {
      id: 'rec-chili',
      name: 'Hearty Beef & Bean Chili',
      category: 'Soup / Main',
      base_servings: 65,
      prep_min: 20,
      cook_min: 45,
      allergens: [],
      steps: [
        'Brown ground beef in kettle to >=155°F.',
        'Add kidney beans, black beans, tomato sauce, and chopped garlic.',
        'Simmer 35 min stirring often until >=165°F; hold >=135°F.',
        'Serve with crackers or biscuits.'
      ],
      ingredients: [
        { name: 'Ground beef (hamburger)', qty: 15, unit: 'lbs', inv_id: 'item-56', stock_per_unit: 5, per100: 4.62 },
        { name: 'Kidney beans', qty: 12, unit: 'cups', inv_id: 'item-15', stock_per_unit: 12, per100: 1.54 },
        { name: 'Black beans', qty: 16, unit: 'cups', inv_id: 'item-19', stock_per_unit: 8, per100: 3.08 },
        { name: 'Tomato sauce', qty: 24, unit: 'cups', inv_id: 'item-22', stock_per_unit: 8, per100: 4.62 },
        { name: 'Chopped garlic', qty: 4, unit: 'tbsp', inv_id: 'item-69', stock_per_unit: 32, per100: 0.19 },
        { name: 'Biscuits', qty: 65, unit: 'pieces', inv_id: 'item-58', stock_per_unit: 65, per100: 1.54 }
      ]
    },
    {
      id: 'rec-thanksgiving',
      name: 'Holiday Turkey Feast (Turkey, Mash, Gravy, Green Beans & Cranberry)',
      category: 'Holiday Feast',
      base_servings: 75,
      prep_min: 45,
      cook_min: 90,
      allergens: ['milk', 'wheat'],
      steps: [
        'Thaw turkeys in Walk-in cooler 48 hrs prior; roast to >=165°F.',
        'Prepare mashed potatoes with block butter and milk.',
        'Heat chicken gravy (>=165°F) and green beans (>=135°F).',
        'Serve with cranberry sauce & Daily Salad Bar.'
      ],
      ingredients: [
        { name: 'Turkeys', qty: 38, unit: 'lbs', inv_id: 'item-49', stock_per_unit: 20, per100: 2.53 },
        { name: 'Mashed potatoes (flakes)', qty: 24, unit: 'cups', inv_id: 'item-30', stock_per_unit: 16, per100: 2 },
        { name: 'Block butter', qty: 16, unit: 'tbsp', inv_id: 'item-65', stock_per_unit: 32, per100: 0.67 },
        { name: 'Chicken gravy', qty: 16, unit: 'cups', inv_id: 'item-36', stock_per_unit: 4, per100: 5.33 },
        { name: 'Green beans', qty: 18, unit: 'cups', inv_id: 'item-18', stock_per_unit: 12, per100: 2 },
        { name: 'Cranberry sauce', qty: 8, unit: 'cups', inv_id: 'item-39', stock_per_unit: 4, per100: 2.67 }
      ]
    }
  ];
}

export function getDefaultState() {
  const today = localDateStr();
  return {
    activeTab: 'dashboard',
    activeUserId: 'usr-1',
    isLocked: false,
    autoLockMinutes: 5,
    theme: 'light',
    textZoom: 0,
    startTimestamp: Date.now(),
    horizon: 'days',
    cadence: 'W',
    poOpenQty: {},
    selectedRecipeId: 'rec-spaghetti',
    recipeScale: 65,
    selectedSheetDate: null,
    checklistFreq: 'daily',
    reportMonth: today.slice(0, 7),
    dismissedGuides: {},
    donations: [],
    items: buildSeedInventory(),
    recipes: buildSeedRecipes(),
    menuPlan: [
      { id: 'mp-nov-16', service_date: '2026-11-16', recipe_id: '', custom_title: 'Chicken Sandwich, Chips, Potato Salad', menu_type: 'RECIPE', planned_portions: 65, served_portions: 65, status: 'SERVED', circumstance: 'Normal Day', note: 'Imported from schedule', logged_by: 'William Clark' },
      { id: 'mp-nov-17', service_date: '2026-11-17', recipe_id: '', custom_title: 'Goulash, Bread Sticks (2)', menu_type: 'RECIPE', planned_portions: 65, served_portions: 65, status: 'SERVED', circumstance: 'Normal Day', note: 'Imported from schedule', logged_by: 'William Clark' },
      { id: 'mp-nov-18', service_date: '2026-11-18', recipe_id: '', custom_title: 'Hot Dogs (2), Baked Beans', menu_type: 'RECIPE', planned_portions: 65, served_portions: 65, status: 'SERVED', circumstance: 'Normal Day', note: 'Imported from schedule', logged_by: 'William Clark' },
      { id: 'mp-nov-20', service_date: '2026-11-20', recipe_id: '', custom_title: 'Leftovers or Beef Stew over noodles', menu_type: 'RECIPE', planned_portions: 0, served_portions: null, status: 'PLANNED', circumstance: 'Normal Day', note: '', logged_by: '' },
      { id: 'mp-nov-23', service_date: '2026-11-23', recipe_id: '', custom_title: 'Tuna Salad Sandwich & chips, Mac Salad', menu_type: 'RECIPE', planned_portions: 0, served_portions: null, status: 'PLANNED', circumstance: 'Normal Day', note: '', logged_by: '' },
      { id: 'mp-nov-24', service_date: '2026-11-24', recipe_id: '', custom_title: 'Traditional Thanksgiving Dinner (Turkey, Mash, Stuffing, Green Beans, Cranberry, Rolls & Pie)', menu_type: 'RECIPE', planned_portions: 0, served_portions: null, status: 'PLANNED', circumstance: 'Holiday Week', note: '', logged_by: '' },
      { id: 'mp-nov-25', service_date: '2026-11-25', recipe_id: '', custom_title: 'Leftovers Service', menu_type: 'LEFTOVERS', planned_portions: 0, served_portions: null, status: 'PLANNED', circumstance: 'Holiday Week', note: '', logged_by: '' },
      { id: 'mp-nov-26', service_date: '2026-11-26', recipe_id: '', custom_title: 'Office Closed (Thanksgiving)', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '', logged_by: '' },
      { id: 'mp-nov-27', service_date: '2026-11-27', recipe_id: '', custom_title: 'Office Closed', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '', logged_by: '' },
      { id: 'mp-nov-30', service_date: '2026-11-30', recipe_id: 'rec-spaghetti', custom_title: 'Spaghetti', menu_type: 'RECIPE', planned_portions: 0, served_portions: null, status: 'PLANNED', circumstance: 'Normal Day', note: '', logged_by: '' }
    ],
    purchaseOrders: [],
    transactions: [],
    safetyLogs: {},
    storageTags: [],
    checklists: [
      ...CLEANING_TASKS.map((t, i) => ({ id: 'chk-d-' + i, freq: 'daily', category: 'Food Safety / Cleaning', title: t, done: false, done_by: '', done_at: '', priority_carryover: false })),
      { id: 'chk-w-1', freq: 'weekly', category: 'Ordering', title: 'Review Weekly Marberger & Produce Order (Friday)', done: false, done_by: '', done_at: '', priority_carryover: false },
      { id: 'chk-w-2', freq: 'weekly', category: 'Food Safety', title: 'Calibrate probe thermometers (32°F ice-point test)', done: false, done_by: '', done_at: '', priority_carryover: false },
      { id: 'chk-m-1', freq: 'monthly', category: 'Ordering', title: 'Finalize Monthly Jordan Banana Order (3rd Friday)', done: false, done_by: '', done_at: '', priority_carryover: false },
      { id: 'chk-m-2', freq: 'monthly', category: 'Inventory', title: 'Complete full Blind Physical Count & Reconcile', done: false, done_by: '', done_at: '', priority_carryover: false }
    ],
    blindAudits: [],
    blindDraft: { zone: LOCATIONS[0], mode: 'live', search: '', revealed: false, counts: {} },
    announcements: [
      { id: 'ann-1', priority: 'urgent', title: 'Thanksgiving Holiday Closing (Nov 26–27)', body: 'Kitchen & office closed Thu Nov 26 & Fri Nov 27. Thanksgiving Dinner is Tue Nov 24 (75 portions).', author: 'William Clark', created_at: '2026-11-16', alert_at: '', repeat_rule: 'none', repeat_days: [], expires_at: '2026-11-27', dismissed_by: {} },
      { id: 'ann-2', priority: 'reminder', title: 'Weekly & Monthly Order Schedule', body: 'Marberger (dairy) and Produce can be ordered weekly. Dry Goods & Frozen items (Jordan Banana) are ordered monthly on the 3rd Friday.', author: 'William Clark', created_at: '2026-11-16', alert_at: '', repeat_rule: 'weekly', repeat_days: [5], expires_at: '', dismissed_by: {} }
    ],
    messages: [],
    activityLogs: [],
    users: [
      makeUser('usr-1', 'William Clark', 'ADMIN', 'WC', '1234', true),
      makeUser('usr-2', 'Kitchen Manager', 'MANAGER', 'KM', '1111', true),
      makeUser('usr-3', 'Sabrina', 'STAFF', 'SB', '2222', true),
      makeUser('usr-4', 'Volunteer Team', 'VOLUNTEER', 'VT', '0000', true)
    ],
    trainingModules: [
      { id: 'trn-1', role: 'ALL', title: 'Welcome, Role Boundaries & Auto-Lock', content: 'Welcome to The Salvation Army Community Meals KMS (Butler, PA).\n\nEvery stock change, temp log, and checklist tick is stamped with your name. Shared tablets auto-lock after 5 minutes of inactivity.' },
      { id: 'trn-2', role: 'ALL', title: 'Daily Temps, Salad Bar & Variable Shelf Lives', content: 'On service days (Mon/Tue/Wed/Fri), log all 6 temperature checks in Safety.\n\nUse 1-Tap Date Labels for storage: Cut Salad Greens & Fruit = 3 days; Dairy/Deli Salads = 4 days; Cooked Entrees = 7 days; Freezer = 90 days.' },
      { id: 'trn-3', role: 'VOLUNTEER', title: 'Volunteer Guide: Prep, Blind Counts & Temps', content: '1. View Recipes (scale 40-80) & Menu Planner (read-only).\n2. Check off Next-Day Prep pulls and Daily Checklists.\n3. Log 6-point Temps, tag Leftovers/Salad Bar, and submit Section Blind Counts.' },
      { id: 'trn-4', role: 'STAFF', title: 'Staff Operations: PO Check-In, Donations & Service', content: '1. Reconcile arriving POs (entering exact received quantities) and log In-Kind Donations (with printable IRS Tax Receipts) in PO Check-In & Donations.\n2. Create PO Requests in Orders & POs.\n3. Schedule meals and mark Served to deduct Living Stock.' },
      { id: 'trn-5', role: 'MANAGER', title: 'Manager Guide: PO Approvals, Pars & Funding Reports', content: '1. Approve, edit, and place POs with Marberger & Jordan Banana.\n2. Set Par Levels, reconcile Blind Audits, and edit historical attendance.\n3. Access Executive, Funding & Donation Reports.' },
      { id: 'trn-6', role: 'ADMIN', title: 'Admin Guide: Users, PINs, Announcements & Backups', content: 'Full system control: manage ADMIN / MANAGER / STAFF / VOLUNTEER logins & PINs, post/schedule Announcements, configure Auto-Lock, and export/restore full JSON backups.' }
    ],
    lastCarryoverDate: today
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        const merged = Object.assign(getDefaultState(), parsed);
        merged.items = merged.items.map(normalizeInventoryItem);
        setTimeout(() => { try { sanitizeLoadedState(); } catch (_) {} }, 0);
        if (Array.isArray(merged.recipes)) merged.recipes = merged.recipes.map(normalizeRecipe);
        return merged;
      }
    }
  } catch (e) {}
  return getDefaultState();
}

// Mutable Shared Store
export let state = loadInitialState();
export let undoSnapshot = null;
export let sbClient = null;
export let syncStatus = 'local';
export let sessionPin = '';
export let onStateRender = null;

export function setRenderCallback(fn) {
  onStateRender = fn;
}

export function replaceState(nextState) {
  state = nextState;
}

export function setSessionPin(pin) {
  sessionPin = pin;
}

export function cloudManaged() {
  return !!state.cloudManaged;
}

// Offline support: changes a signed-in user saves while the cloud is confirmed unreachable are
// flagged, then uploaded first when the connection comes back, before cloud data is read in
// over them. Only a device that has loaded cloud data before can flag changes, so a fresh
// install's starter data never overwrites the cloud. Sync stays whole-table, last write wins.
const PENDING_SYNC_KEY = STORAGE_KEY + ':pending-sync';
const LAST_CLOUD_SYNC_KEY = STORAGE_KEY + ':last-cloud-sync';
let offlineConfirmed = false;
function markPendingSync(on) {
  try { if (on) localStorage.setItem(PENDING_SYNC_KEY, String(Date.now())); else localStorage.removeItem(PENDING_SYNC_KEY); } catch (_) {}
}
function userChangeCanFlag() {
  let hasCloudCopy = false;
  try { hasCloudCopy = !!localStorage.getItem(LAST_CLOUD_SYNC_KEY); } catch (_) {}
  return !!(state.cloudManaged && hasCloudCopy && state.activeUserId && !state.isLocked);
}
export function hasPendingSync() {
  try { return !!localStorage.getItem(PENDING_SYNC_KEY); } catch (_) { return false; }
}

export function saveState() {
  try { enforceDataAccuracy(); } catch (_) {}
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
  const offlineNow = offlineConfirmed || (typeof navigator !== 'undefined' && navigator.onLine === false);
  if (offlineNow && userChangeCanFlag()) markPendingSync(true);
  syncToSupabase();
}

// Recipe Parsing & Normalization (Depends on state.items)
export function recomputeIngredientPer100(ing, baseServings) {
  const base = Math.max(1, Number(baseServings) || 65);
  const inv = ing.inv_id ? state.items.find(x => x.id === ing.inv_id) : null;
  if (!inv) return;
  const qty = Number(ing.qty) || 0;
  if (qty <= 0) { ing.per100 = 0; return; }

  if (Number(ing.stock_per_unit) > 0) {
    ing.per100 = Math.round((qty / Number(ing.stock_per_unit)) * (100 / base) * 1000) / 1000;
    return;
  }

  const conv = convertCulinaryUnit(qty, ing.unit, inv.unit);
  if (conv !== null) {
    ing.per100 = Math.round(conv * (100 / base) * 1000) / 1000;
    return;
  }

  const su = String(inv.unit || '').toLowerCase();
  const nm = String(inv.name || '').toLowerCase();
  const ru = normUnit(ing.unit);
  const inTbsp = convertCulinaryUnit(qty, ru, 'tbsp');
  const inCups = convertCulinaryUnit(qty, ru, 'cups');
  const inLbs = convertCulinaryUnit(qty, ru, 'lbs');

  let stockUnits = null;
  if (su === 'jars' && inTbsp !== null) stockUnits = inTbsp / 32; // 16 oz jar = 32 tbsp
  else if ((su === 'bottles' || su === 'jugs') && inCups !== null) stockUnits = inCups / 16; // 1 gal bottle/jug = 16 cups
  else if ((su === 'bottles' || su === 'jugs') && inLbs !== null) stockUnits = inLbs / 8; // ~8 lbs per gal
  else if (su === 'crates' && inCups !== null) stockUnits = inCups / 64; // 4 gal crate = 64 cups
  else if (su === 'cans' && inCups !== null) stockUnits = inCups / 12; // #10 can ≈ 12 cups
  else if (su === 'cans' && inLbs !== null) stockUnits = inLbs / 6.5;
  else if ((su === 'boxes' || su === 'bags' || su === 'packs') && inLbs !== null) stockUnits = inLbs / 5;
  else if (su === 'cases' && /breadstick|biscuit|hot dog|meatball|patt/i.test(nm) && ru === 'pieces') stockUnits = qty / 65;
  else if (su === 'cases' && inLbs !== null) stockUnits = inLbs / 30;
  else if (su === 'cases' && inCups !== null) stockUnits = inCups / 72;
  else if (su === 'pieces' && inLbs !== null) stockUnits = inLbs / 1;
  else if (su === 'pieces' && ru === 'pieces') stockUnits = qty;

  if (stockUnits !== null) {
    ing.per100 = Math.round(stockUnits * (100 / base) * 1000) / 1000;
  }
}

export function parseIngredientLine(rawLine, baseServings) {
  const uniMap = { '⅛': ' 1/8', '¼': ' 1/4', '⅓': ' 1/3', '⅜': ' 3/8', '½': ' 1/2', '⅝': ' 5/8', '⅔': ' 2/3', '¾': ' 3/4', '⅞': ' 7/8' };
  let ln = String(rawLine || '').trim();
  Object.keys(uniMap).forEach(k => { ln = ln.split(k).join(uniMap[k]); });
  ln = ln.replace(/^[-*•]\s*/, '').replace(/\s+/g, ' ').trim();
  const m = ln.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*(fl\s+oz|[a-zA-Z#]+)?\s+(.+)$/i);
  if (!m) return { name: ln, qty: 0, unit: 'to taste', inv_id: '', stock_per_unit: 0, per100: 0 };
  const parseFrac = (tok) => {
    const parts = String(tok).trim().split(/\s+/);
    let sum = 0;
    parts.forEach(p => {
      if (p.includes('/')) { const [a, b] = p.split('/').map(Number); sum += b ? (a / b) : 0; }
      else sum += parseFloat(p) || 0;
    });
    return sum || 1;
  };
  const q = parseFrac(m[1]);
  const rawU = (m[3] || '').toLowerCase();
  const knownUnit = rawU && (UNIT_ALIASES[rawU] || KITCHEN_UNITS.includes(rawU));
  const unit = knownUnit ? normUnit(rawU) : 'pieces';
  const ingName = cleanItemName(knownUnit ? m[4] : ((m[3] ? m[3] + ' ' : '') + m[4]));
  const words = ingName.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2);
  const matchInv = state.items.find(i => {
    const iname = i.name.toLowerCase();
    return words.some(w => iname.includes(w));
  });
  const ingObj = { name: ingName, qty: Math.round(q * 100) / 100, unit, inv_id: matchInv ? matchInv.id : '', stock_per_unit: 0, per100: 0 };
  recomputeIngredientPer100(ingObj, baseServings);
  return ingObj;
}

export function normalizeRecipe(r) {
  if (!r || typeof r !== 'object') return r;
  const baseServ = Math.max(1, Number(r.base_servings) || 65);
  const rawSteps = Array.isArray(r.steps) && r.steps.length
    ? r.steps
    : String(r.directions || '').split(/\r?\n+/).filter(Boolean);
  const steps = rawSteps.map(s => String(s || '').replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean);
  const ingredients = (Array.isArray(r.ingredients) ? r.ingredients : []).map(g => {
    const unit = normUnit(g.unit || (Number(g.qty) > 0 ? 'pieces' : 'to taste'));
    const ing = {
      name: cleanItemName(g.name || 'Ingredient'),
      qty: unit === 'to taste' ? 0 : (Number(g.qty) || 0),
      unit,
      inv_id: g.inv_id || '',
      stock_per_unit: Number(g.stock_per_unit) || 0,
      per100: Number(g.per100) || 0
    };
    recomputeIngredientPer100(ing, baseServ);
    return ing;
  });
  const out = {
    ...r,
    name: String(r.name || 'Untitled Recipe').trim(),
    category: String(r.category || 'Main Entree').trim() || 'Main Entree',
    base_servings: baseServ,
    prep_min: Math.max(0, Number(r.prep_min) || 20),
    cook_min: Math.max(0, Number(r.cook_min) || 35),
    allergens: Array.from(new Set((Array.isArray(r.allergens) ? r.allergens : []).map(a => String(a || '').toLowerCase().trim()).filter(Boolean))),
    photo_url: String(r.photo_url || '').trim(),
    notes: String(r.notes || '').trim(),
    steps,
    ingredients
  };
  delete out.directions;
  return out;
}

export function parsePastedRecipe(raw) {
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const name = lines[0] || 'Imported Recipe';
  let servings = 4;
  const srvMatch = raw.match(/servings?\s*[:\-]?\s*(\d+)/i) || raw.match(/makes?\s*(\d+)/i);
  if (srvMatch) servings = Math.max(1, parseInt(srvMatch[1], 10));

  const allergenKeywords = {
    milk: /milk|butter|cheese|cream|yogurt|cheddar|mozzarella|parmesan/i,
    eggs: /\beggs?\b/i,
    wheat: /flour|pasta|spaghetti|penne|noodles|macaroni|bread|biscuit|cracker|wheat/i,
    soy: /\bsoy\b|tofu/i,
    peanuts: /peanut/i,
    'tree nuts': /almond|walnut|pecan|cashew/i,
    fish: /tuna|salmon|fish|cod/i,
    shellfish: /shrimp|crab|lobster/i,
    sesame: /sesame|tahini/i
  };
  const allergens = Object.keys(allergenKeywords).filter(a => allergenKeywords[a].test(raw));

  const ingredients = [];
  const steps = [];
  let mode = 'ing';
  lines.slice(1).forEach(ln => {
    if (/^(servings?|portions?|yield|makes|prep(?:\s+time)?|cook(?:\s+time)?|total(?:\s+time)?)\s*[:\-]/i.test(ln.trim())) return;
    if (/^(directions|instructions|steps|method)/i.test(ln)) { mode = 'step'; return; }
    if (/^(ingredients)/i.test(ln)) { mode = 'ing'; return; }
    if (mode === 'step' || /^\d+[\.\)]\s/.test(ln)) {
      steps.push(ln.replace(/^\d+[\.\)]\s*/, ''));
    } else {
      ingredients.push(parseIngredientLine(ln, servings));
    }
  });
  return normalizeRecipe({ id: uid('rec'), name, category: 'Main Entree', base_servings: servings, prep_min: 20, cook_min: 35, allergens, steps, ingredients });
}

// Role Access Control (ADMIN, MANAGER, STAFF, VOLUNTEER)
export const ROLE_TABS = {
  ADMIN: ['dashboard', 'stock', 'orders', 'receive', 'menu', 'menu_planner', 'prep', 'recipes', 'safety', 'storage', 'checklists', 'eod', 'forecasting', 'records', 'report', 'users', 'help'],
  MANAGER: ['dashboard', 'stock', 'orders', 'receive', 'menu', 'menu_planner', 'prep', 'recipes', 'safety', 'storage', 'checklists', 'eod', 'forecasting', 'records', 'report', 'users', 'help'],
  STAFF: ['dashboard', 'stock', 'orders', 'receive', 'menu', 'menu_planner', 'prep', 'recipes', 'safety', 'storage', 'checklists', 'eod', 'forecasting', 'records', 'help'],
  VOLUNTEER: ['dashboard', 'stock', 'menu', 'menu_planner', 'prep', 'recipes', 'safety', 'storage', 'checklists', 'eod', 'records', 'help']
};

export const ROLE_RANK = { ADMIN: 4, MANAGER: 3, STAFF: 2, VOLUNTEER: 1 };

export function normalizeRole(role) {
  const r = String(role || '').trim().toUpperCase();
  if (r === 'ADMIN') return 'ADMIN';
  if (r === 'MANAGER') return 'MANAGER';
  if (r === 'STAFF') return 'STAFF';
  if (r === 'VOLUNTEER') return 'VOLUNTEER';
  return 'VOLUNTEER';
}

export function sortUsersByRoleAndName(list) {
  return [...(list || [])].sort((a, b) => (ROLE_RANK[normalizeRole(b.role)] || 0) - (ROLE_RANK[normalizeRole(a.role)] || 0) || (a.name || '').localeCompare(b.name || ''));
}

export function isAdminRole(u) {
  return normalizeRole((u || getActiveUser()).role) === 'ADMIN';
}

export function canManageUserAccount(actor, target) {
  const a = actor || getActiveUser();
  const aRole = normalizeRole(a.role);
  if (aRole !== 'ADMIN' && aRole !== 'MANAGER') return false;
  if (!target || target.id === 'usr-1') return false;
  const tRank = ROLE_RANK[normalizeRole(target.role)] || 0;
  const aRank = ROLE_RANK[aRole] || 0;
  return aRole === 'ADMIN' ? tRank <= aRank : tRank < aRank;
}

export function isMgmtOrHigher(u) {
  const r = normalizeRole((u || getActiveUser()).role);
  return r === 'ADMIN' || r === 'MANAGER';
}

export function isStaffOrHigher(u) {
  const r = normalizeRole((u || getActiveUser()).role);
  return r === 'ADMIN' || r === 'MANAGER' || r === 'STAFF';
}

export function getActiveUser() {
  const u = (state.users || []).find(x => x.id === state.activeUserId && x.active !== false) || state.users[0];
  if (u) u.role = normalizeRole(u.role);
  return u;
}

export function getAllowedTabs(user) {
  const u = user || getActiveUser() || { role: 'VOLUNTEER' };
  const role = normalizeRole(u.role);
  const volunteerTabs = ['dashboard', 'menu', 'prep', 'recipes', 'safety', 'storage', 'checklists', 'eod', 'help'];
  const staffTabs = [...volunteerTabs, 'menu_planner', 'stock', 'orders', 'receive', 'records', 'forecasting'];
  const mgrTabs = [...staffTabs, 'report', 'users'];

  if (role === 'ADMIN' || role === 'MANAGER') return mgrTabs;
  if (role === 'STAFF') return staffTabs;
  return volunteerTabs;
}

export function ensureOwnerIntegrity() {
  if (!Array.isArray(state.users)) state.users = [];
  let owner = state.users.find(u => u.id === 'usr-1');
  if (!owner) {
    owner = makeUser('usr-1', 'William Clark', 'ADMIN', 'WC', '1234', true);
    state.users.unshift(owner);
  }
  owner.role = 'ADMIN';
  owner.active = true;
  return owner;
}

// Activity Logging & Undo
export function logActivity(category, detail) {
  const u = getActiveUser();
  state.activityLogs.unshift({
    id: uid('act'),
    actor_name: u.name,
    actor_role: u.role,
    category,
    detail,
    timestamp_label: nowStamp(),
    created_at_ms: Date.now()
  });
  if (state.activityLogs.length > 300) state.activityLogs.length = 300;
}

export function snapUndo() {
  undoSnapshot = JSON.stringify(state.items);
}

export function doUndo() {
  if (!undoSnapshot) { showToast('Nothing to undo', 'warn'); return; }
  state.items = JSON.parse(undoSnapshot);
  undoSnapshot = null;
  logActivity('UNDO', 'Undid last stock change');
  saveState();
  if (onStateRender) onStateRender();
  showToast('Undid last stock change');
}

// Auto-Learning Par Levels & Stock Status
export function recordUsage(item, amount) {
  if (amount <= 0) return;
  item.usage_log = item.usage_log || [];
  const now = Date.now();
  item.usage_log.push([now, amount]);
  item.usage_log = item.usage_log.filter(e => now - e[0] < 8 * WK_MS);
}

export function relearnPars() {
  const weeks = Math.min(8, (Date.now() - (state.startTimestamp || Date.now())) / WK_MS);
  if (weeks < 1) return;
  const now = Date.now();
  state.items.forEach(x => {
    if (x.par_manual || !x.usage_log || !x.usage_log.length) return;
    let total = 0;
    x.usage_log.forEach(e => { if (now - e[0] <= weeks * WK_MS) total += e[1]; });
    if (total <= 0) return;
    const cycleWeeks = x.cadence === 'W' ? 1 : 4.33;
    x.par = Math.round(((total / weeks) * cycleWeeks * 1.25) * 100) / 100;
    x.par_learned = true;
  });
}

export function learnMessage() {
  const weeks = (Date.now() - (state.startTimestamp || Date.now())) / WK_MS;
  if (weeks < 1) {
    return `Learning: ${Math.max(1, Math.ceil(7 - weeks * 7))} more day(s) of use needed before par levels auto-update.`;
  }
  return `Par levels auto-update from the last ${Math.min(8, Math.floor(weeks))} week(s) of use (+25% safety stock). Editing a par manually locks that item.`;
}

export function itemStatus(x) {
  if (x.on_hand <= 0) return 'OUT';
  if (x.par > 0 && itemNeed(x) >= 1) return 'LOW';
  return 'OK';
}

export function itemNeed(x) {
  return Math.max(0, Math.round(((Number(x.par) || 0) - (Number(x.on_hand) || 0)) * 100) / 100);
}

// Forecasting & Order Demand Engine
export function getOpenServedHistory() {
  return (state.menuPlan || [])
    .filter(m => m.status === 'SERVED' && Number(m.served_portions) > 0 && m.circumstance !== 'Closed / Federal Holiday')
    .sort((a, b) => a.service_date.localeCompare(b.service_date));
}

export function isNearFederalHoliday(dateStr) {
  for (let o = -3; o <= 3; o++) {
    if (o === 0) continue;
    const hol = getFederalHoliday(addDays(dateStr, o));
    if (hol) return hol;
  }
  return '';
}

export function getForecastMetrics() {
  // __dedupedForMetrics
  if (Array.isArray(state.menuPlan) && state.menuPlan.length) state.menuPlan = dedupeMenuPlanEntries(state.menuPlan);
  const open = getOpenServedHistory().slice(-210);
  const recent = open.slice(-40);
  const avgAll = open.length ? open.reduce((s, m) => s + Number(m.served_portions), 0) / open.length : 60;
  const avgRecent = recent.length ? recent.reduce((s, m) => s + Number(m.served_portions), 0) / recent.length : avgAll;
  const dowNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const dowFactor = {};
  [1, 2, 3, 5].forEach(d => {
    const arr = recent.filter(m => new Date(m.service_date + 'T12:00:00').getDay() === d);
    const dAvg = arr.length ? arr.reduce((s, m) => s + Number(m.served_portions), 0) / arr.length : avgRecent;
    dowFactor[dowNames[d]] = avgRecent > 0 ? Math.min(1.4, Math.max(0.65, dAvg / avgRecent)) : 1;
  });
  const buckets = { start: [], mid: [], end: [] };
  recent.forEach(m => {
    const day = parseInt(String(m.service_date).slice(8, 10), 10) || 15;
    buckets[day <= 10 ? 'start' : day <= 20 ? 'mid' : 'end'].push(Number(m.served_portions));
  });
  const bucketFactor = {};
  ['start', 'mid', 'end'].forEach(k => {
    const arr = buckets[k];
    const bAvg = arr.length >= 2 ? arr.reduce((a, b) => a + b, 0) / arr.length : avgRecent;
    bucketFactor[k] = avgRecent > 0 ? Math.min(1.25, Math.max(0.8, bAvg / avgRecent)) : 1;
  });

  const mealMap = {};
  open.forEach(m => {
    const r = m.recipe_id ? state.recipes.find(x => x.id === m.recipe_id) : null;
    const title = ((r ? r.name : m.custom_title) || '').trim();
    if (!title || /bulk history/i.test(title)) return;
    const key = title.toLowerCase();
    if (!mealMap[key]) mealMap[key] = { title, vals: [] };
    mealMap[key].vals.push(Number(m.served_portions));
  });
  const mealStats = Object.values(mealMap).map(g => {
    const avg = g.vals.reduce((a, b) => a + b, 0) / g.vals.length;
    const mult = avgRecent > 0 ? Math.min(1.4, Math.max(0.7, avg / avgRecent)) : 1;
    return { title: g.title, count: g.vals.length, avg, mult, pct: Math.round((mult - 1) * 100) };
  }).sort((a, b) => b.avg - a.avg);

  function mealFactor(titleOrId) {
    if (!titleOrId) return 1;
    const r = state.recipes.find(x => x.id === titleOrId);
    const q = ((r ? r.name : titleOrId) || '').trim().toLowerCase();
    if (!q) return 1;
    const hit = mealStats.find(ms => ms.title.toLowerCase() === q || ms.title.toLowerCase().includes(q) || q.includes(ms.title.toLowerCase()));
    return hit ? hit.mult : 1;
  }

  const circMap = {};
  open.forEach(m => {
    const c = (m.circumstance || 'Normal Day').trim();
    if (!circMap[c]) circMap[c] = [];
    circMap[c].push(Number(m.served_portions));
  });
  const defaultCircMult = { 'Normal Day': 1, 'Holiday Week': 1.15, 'Local Event / Drive': 1.15, 'Snow / Cold Snap': 0.85, 'Heavy Rain / Storm': 0.88 };
  const circStats = Object.keys(circMap).map(c => {
    const arr = circMap[c];
    const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
    const mult = avgRecent > 0 ? Math.min(1.4, Math.max(0.6, avg / avgRecent)) : (defaultCircMult[c] || 1);
    return { name: c, count: arr.length, avg, mult, pct: Math.round((mult - 1) * 100) };
  });
  function circFactor(cName) {
    if (!cName || cName === 'Normal Day') return 1;
    const hit = circStats.find(cs => cs.name === cName);
    return hit ? hit.mult : (defaultCircMult[cName] || 1);
  }

  const nearHolVals = open.filter(m => isNearFederalHoliday(m.service_date)).map(m => Number(m.served_portions));
  const nearHolAvg = nearHolVals.length >= 2 ? nearHolVals.reduce((a, b) => a + b, 0) / nearHolVals.length : avgRecent * 1.10;
  const nearHolFactor = avgRecent > 0 ? Math.min(1.35, Math.max(0.75, nearHolAvg / avgRecent)) : 1.10;

  return { openCount: open.length, avgAll, avgRecent, dowFactor, bucketFactor, mealStats, mealFactor, circStats, circFactor, nearHolFactor };
}

export function suggestPortionsOverall() {
  const m = getForecastMetrics();
  return m.openCount ? Math.round(m.avgRecent * 1.1) : 65;
}

export function forecastWeekday(dateStr, mealTitleOrId, circumstance) {
  if (getFederalHoliday(dateStr)) return 0;
  const mp = (state.menuPlan || []).find(x => x.service_date === dateStr);
  if (mp && mp.status === 'CLOSED') return 0;
  const m = getForecastMetrics();
  if (!m.openCount) return 65;
  const dowNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const dn = dowNames[new Date(dateStr + 'T12:00:00').getDay()];
  const day = parseInt(String(dateStr).slice(8, 10), 10) || 15;
  const bKey = day <= 10 ? 'start' : day <= 20 ? 'mid' : 'end';
  const mRef = mealTitleOrId || (mp ? (mp.recipe_id || mp.custom_title) : '');
  const mMult = mRef ? m.mealFactor(mRef) : 1;
  const cRef = circumstance || (mp ? mp.circumstance : '');
  const cMult = cRef ? m.circFactor(cRef) : 1;
  const holMult = isNearFederalHoliday(dateStr) ? m.nearHolFactor : 1;
  const raw = m.avgRecent * (m.dowFactor[dn] || 1) * ((1 + (m.bucketFactor[bKey] || 1)) / 2) * mMult * cMult * holMult;
  return Math.max(10, Math.round(raw));
}

export function predictedPortions(dateStr) {
  const f = forecastWeekday(dateStr);
  return f > 0 ? f : (suggestPortionsOverall() || 65);
}

export function onOrderQty(itemId) {
  let total = 0;
  (state.purchaseOrders || []).forEach(po => {
    if (['requested', 'approved', 'ordered'].includes(po.status)) {
      (po.lines || []).forEach(l => {
        if (!l.isFee && String(l.item_id) === String(itemId)) {
          const openOrderUnits = Math.max(0, (Number(l.qty) || 0) - (Number(l.received) || 0));
          const packMult = Number(l.packQty || 1) || 1;
          total += openOrderUnits * packMult;
        }
      });
    }
  });
  return Math.round(total * 100) / 100;
}

export function demandForDays(dayList) {
  const d = {};
  dayList.forEach(ds => {
    const mp = state.menuPlan.find(m => m.service_date === ds && m.status !== 'SERVED' && m.status !== 'CLOSED');
    if (!mp || !mp.recipe_id) return;
    const rec = state.recipes.find(r => r.id === mp.recipe_id);
    if (!rec) return;
    const portions = mp.planned_portions || predictedPortions(ds);
    (rec.ingredients || []).forEach(ing => {
      if (!ing.inv_id || !ing.per100) return;
      // ing.per100 is already normalized to stock units per 100 portions
      const stockUnitsNeeded = (Number(ing.per100) * portions) / 100;
      d[ing.inv_id] = Math.round(((d[ing.inv_id] || 0) + stockUnitsNeeded) * 100) / 100;
    });
  });
  return d;
}

export function suggestedOrderAmount(x, d7, d30) {
  const dem = (x.cadence === 'W' ? d7 : d30)[x.id] || 0;
  const demTarget = Math.round(dem * 1.1 * 100) / 100;
  const target = Math.max(Number(x.par) || 0, demTarget);
  const gap = Math.round((target - (Number(x.on_hand) || 0) - onOrderQty(x.id)) * 100) / 100;
  if (gap <= 0) return 0;
  if ((Number(x.on_hand) || 0) <= 0 && target > 0) return Math.max(1, Math.floor(gap));
  return gap >= 1 ? Math.floor(gap) : 0;
}

// Holiday & Order Announcements
export function isHolidayOrClosedDay(ds) {
  if (getFederalHoliday(ds)) return getFederalHoliday(ds);
  const mp = (state.menuPlan || []).find(m => m.service_date === ds && m.status === 'CLOSED');
  return mp ? (mp.custom_title || 'Office Closed') : '';
}

export function adjustOrderDateForHoliday(targetDateStr) {
  let d = targetDateStr;
  const holOn = isHolidayOrClosedDay(d);
  const holPrev = getFederalHoliday(addDays(d, -1));
  const holNext = getFederalHoliday(addDays(d, 1));
  const nearHol = holOn || holPrev || holNext;
  if (!nearHol) return { date: d, adjusted: false, reason: '' };
  let cursor = d;
  for (let i = 0; i < 7; i++) {
    const dow = new Date(cursor + 'T12:00:00').getDay();
    if ([1, 2, 3, 4, 5].includes(dow) && !isHolidayOrClosedDay(cursor) && !getFederalHoliday(addDays(cursor, 1))) {
      return { date: cursor, adjusted: cursor !== targetDateStr, reason: nearHol };
    }
    cursor = addDays(cursor, -1);
  }
  return { date: d, adjusted: false, reason: nearHol };
}

export function getAutoHolidayAndOrderAnnouncements(todayStr) {
  const today = todayStr || localDateStr();
  const list = [];
  const holHits = [];
  for (let i = 0; i <= 14; i++) {
    const ds = addDays(today, i);
    const h = getFederalHoliday(ds);
    if (h) holHits.push({ date: ds, name: h, daysAway: i });
  }
  if (holHits.length) {
    const first = holHits[0];
    const labels = holHits.map(x => `${dLabel(x.date)} (${x.name})`).join(', ');
    list.push({
      id: 'auto-hol-' + first.date, isAuto: true, priority: 'urgent',
      title: `Upcoming Holiday Closing: ${first.name}`,
      body: `Salvation Army Community Kitchen is closed on ${labels}. Plan extra portions on the open service day before the holiday and adjust deliveries accordingly.`,
      author: 'Holiday Schedule', created_at: today
    });
  }
  const todayDow = new Date(today + 'T12:00:00').getDay();
  const daysToFri = (5 - todayDow + 7) % 7;
  const nextFri = addDays(today, daysToFri);
  const wAdj = adjustOrderDateForHoliday(nextFri);
  const wLowCount = state.items.filter(x => !x.discontinued && x.cadence === 'W' && itemStatus(x) !== 'OK').length;
  if (wAdj.date >= today && wAdj.date <= addDays(today, 4)) {
    list.push({
      id: 'auto-ord-w-' + wAdj.date, isAuto: true, priority: wAdj.adjusted ? 'urgent' : 'reminder',
      title: wAdj.adjusted ? `Weekly Marberger & Produce Order — Adjusted for ${wAdj.reason}` : `Weekly Marberger & Produce Order Due ${wAdj.date === today ? 'Today' : dLabel(wAdj.date)}`,
      body: wAdj.adjusted
        ? `Normal Friday order (${dLabel(nextFri)}) falls on or near ${wAdj.reason}. Submit & approve your weekly PO early on ${dLabel(wAdj.date)}. (${wLowCount} item(s) below par)`
        : `Review Orders & POs and submit your weekly Marberger & Produce order on ${dLabel(wAdj.date)}. (${wLowCount} item(s) below par)`,
      author: 'Order Schedule', created_at: today
    });
  }
  const nowD = new Date(today + 'T12:00:00');
  let m3Fri = getThirdFriday(nowD.getFullYear(), nowD.getMonth());
  if (addDays(m3Fri, 1) < today) {
    const nextMo = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 1, 12);
    m3Fri = getThirdFriday(nextMo.getFullYear(), nextMo.getMonth());
  }
  const mAdj = adjustOrderDateForHoliday(m3Fri);
  const mLowCount = state.items.filter(x => !x.discontinued && x.cadence === 'M' && itemStatus(x) !== 'OK').length;
  if (mAdj.date >= today && mAdj.date <= addDays(today, 7)) {
    list.push({
      id: 'auto-ord-m-' + mAdj.date, isAuto: true, priority: mAdj.adjusted ? 'urgent' : 'reminder',
      title: mAdj.adjusted ? `Monthly Jordan Banana Order — Adjusted for ${mAdj.reason}` : `Monthly Jordan Banana Order Due ${mAdj.date === today ? 'Today' : dLabel(mAdj.date)}`,
      body: mAdj.adjusted
        ? `3rd-Friday order (${dLabel(m3Fri)}) falls on or near ${mAdj.reason}. Submit & approve your monthly whole-case PO early on ${dLabel(mAdj.date)}. (${mLowCount} item(s) below par)`
        : `Monthly dry & frozen whole-case order for Jordan Banana is due ${dLabel(mAdj.date)}. (${mLowCount} item(s) below par)`,
      author: 'Order Schedule', created_at: today
    });
  }
  return list;
}

// Supabase Sync & RPC Auth
export function updateSyncUI() {
  const dot = document.getElementById('sync-dot');
  const lbl = document.getElementById('sync-label');
  if (!dot || !lbl) return;
  if (syncStatus === 'live') {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
    lbl.textContent = 'Live Supabase Sync';
  } else if (syncStatus === 'connecting') {
    dot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
    lbl.textContent = 'Connecting...';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-rose-400';
    lbl.textContent = 'Local Mode';
  }
}

export async function edgeFetch(fnName, init) {
  if (!sbClient) throw new Error('Supabase client not initialized');
  return fetch(SUPABASE_URL + '/functions/v1/' + fnName, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
    },
    body: init.body
  });
}

export async function rpcLogin(userId, pin) {
  const { data, error } = await sbClient.rpc('kms_login', { p_user_id: userId, p_pin: String(pin) });
  if (error) return { ok: false, error: 'network' };
  return data || { ok: false, error: 'network' };
}

export async function rpcSetPin(actorId, actorPin, targetId, newPin, mustChange) {
  const { data, error } = await sbClient.rpc('kms_set_pin', {
    p_actor_id: actorId, p_actor_pin: String(actorPin), p_target_id: targetId,
    p_new_pin: String(newPin), p_must_change: !!mustChange
  });
  if (error) return { ok: false, error: 'network' };
  return data || { ok: false, error: 'network' };
}

export function pinErrorText(res) {
  if (!res) return 'Could not reach the cloud. Check Wi-Fi and try again.';
  if (res.error === 'locked') return `Too many wrong PINs. Try again in ${Math.max(1, Math.ceil((res.retry_seconds || 300) / 60))} min.`;
  if (res.error === 'bad_pin' || res.error === 'bad_actor_pin') return 'Incorrect PIN.';
  if (res.error === 'weak_pin') return 'Choose a stronger PIN (6+ characters, nothing obvious like 123456).';
  if (res.error === 'not_allowed') return 'Your role cannot change that account.';
  if (res.error === 'network') return 'Could not reach the cloud. Check Wi-Fi and try again.';
  return 'Sign-in failed.';
}

export function randomTempPin() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const a = new Uint8Array(8);
  (window.crypto || window.msCrypto).getRandomValues(a);
  return Array.from(a).map(b => chars[b % chars.length]).join('');
}

export function stripLocalPins() {
  (state.users || []).forEach(u => { delete u.pin_hash; delete u.pin_salt; });
}

export function requireRelogin() {
  state.isLocked = true;
  try { sessionStorage.removeItem('sa_kms_session_unlocked'); } catch (e) {}
  sessionPin = '';
  saveState();
  if (onStateRender) onStateRender();
  showToast('Please sign in again to confirm your PIN', 'warn');
}

async function fetchAllRows(table, orderCol, maxRows) {
  const out = []; const page = 1000;
  for (let from = 0; from < maxRows; from += page) {
    const { data, error } = await sbClient.from(table).select('*').order(orderCol, { ascending: false }).range(from, from + page - 1);
    if (error || !data) break;
    out.push(...data);
    if (data.length < page) break;
  }
  return out;
}

export async function syncToSupabase() {
  if (!sbClient || syncStatus === 'local') return;
  try {
    await Promise.all([
      sbClient.from('kms_inventory_items').upsert(state.items.map(x => ({
        id: x.id, sku: x.sku, name: x.name, location: x.location, category: x.category,
        unit: x.unit, pack_label: x.pack_label, units_per_pack: x.units_per_pack || 1,
        on_hand: x.on_hand, par: x.par, par_manual: !!x.par_manual, par_learned: !!x.par_learned,
        cadence: x.cadence, vendor: x.vendor, unit_price: x.unit_price, usage_log: x.usage_log || [],
        discontinued: !!x.discontinued, updated_at: new Date().toISOString()
      })), { onConflict: 'id' }),
      sbClient.from('kms_recipes').upsert(state.recipes.map(r => ({
        id: r.id, name: r.name, category: r.category, base_servings: r.base_servings,
        prep_min: r.prep_min || 20, cook_min: r.cook_min || 35, allergens: r.allergens || [],
        steps: r.steps || [], ingredients: r.ingredients || [],
        photo_url: r.photo_url || '', notes: r.notes || '', updated_at: new Date().toISOString()
      })), { onConflict: 'id' }).then(res => {
        if (res && res.error) {
          sbClient.from('kms_recipes').upsert(state.recipes.map(r => ({
            id: r.id, name: r.name, category: r.category, base_servings: r.base_servings,
            prep_min: r.prep_min || 20, cook_min: r.cook_min || 35, allergens: r.allergens || [],
            steps: r.steps || [], ingredients: r.ingredients || [], updated_at: new Date().toISOString()
          })), { onConflict: 'id' });
        }
      }),
      sbClient.from('kms_menu_plan').upsert(state.menuPlan.map(m => ({
        id: m.id, service_date: m.service_date, recipe_id: m.recipe_id || '', custom_title: m.custom_title || '',
        menu_type: m.menu_type || 'RECIPE', planned_portions: m.planned_portions || 0,
        served_portions: m.served_portions, status: m.status || 'PLANNED', circumstance: m.circumstance || 'Normal Day',
        note: m.note || '', logged_by: m.logged_by || '', prep_checked_items: m.prep_checked_items || {},
        updated_at: new Date().toISOString()
      })), { onConflict: 'id' }),
      sbClient.from('kms_purchase_orders').upsert(state.purchaseOrders.map(p => ({
        id: p.id, po_number: p.po_number, vendor: p.vendor, cadence: p.cadence || 'weekly', status: p.status,
        requested_by: p.requested_by || p.created_by || 'Staff',
        requested_date: p.requested_date || p.created_at || localDateStr(),
        approved_by: p.approved_by || '',
        approved_date: p.approved_date || p.approved_at || '',
        expected_arrival: p.expected_arrival || '',
        vendor_conf: p.vendor_conf || p.invoice_number || '',
        notes: p.notes || (p.verified_total ? `Verified Total: ${Number(p.verified_total).toFixed(2)}` : ''),
        lines: p.lines || [],
        updated_at: new Date().toISOString()
      })), { onConflict: 'id' }),
      sbClient.from('kms_settings').upsert([{ key: 'purchase_orders_v2', value: state.purchaseOrders }], { onConflict: 'key' }),
      sbClient.from('kms_transactions').upsert((() => {
        const seen = new Set();
        const rows = [];
        for (const t of (state.transactions || []).slice(0, 300)) {
          if (!t || !t.id || seen.has(t.id)) continue;
          seen.add(t.id);
          const rawType = String(t.tx_type || 'USE');
          const safeType = rawType;
          rows.push({
            id: String(t.id),
            tx_date: String(t.tx_date || localDateStr()).slice(0, 10),
            tx_type: safeType,
            item_id: t.item_id ? String(t.item_id) : '',
            item_name: String(t.item_name || 'Item'),
            unit: String(t.unit || ''),
            qty: Number.isFinite(Number(t.qty)) ? Number(t.qty) : 0,
            source: String(t.source || ''),
            exp_date: t.exp_date ? String(t.exp_date).slice(0, 10) : '',
            cleared: !!t.cleared,
            reason: String(t.reason || ''),
            cost: Number.isFinite(Number(t.cost)) ? Number(t.cost) : 0,
            po_number: String(t.po_number || ''),
            staff_name: String(t.staff_name || ''),
            note: String(t.note || '')
          });
        }
        return rows;
      })(), { onConflict: 'id' }).then(res => {
        if (res && res.error) console.warn('[KMS] kms_transactions upsert error:', res.error.code, res.error.message, res.error.details || '');
      }),
      sbClient.from('kms_storage_tags').upsert(state.storageTags.map(t => ({
        id: t.id, item_name: t.item_name, tag_category: t.tag_category || 'LEFTOVER', zone: t.zone,
        qty_label: t.qty_label || '', prep_date: t.prep_date, prep_time: t.prep_time || '',
        use_by_date: t.use_by_date, temp_f: t.temp_f, notes: t.notes || '', tagged_by: t.tagged_by || '',
        status: t.status || 'STORED', closed_by: t.closed_by || '', closed_at: t.closed_at || ''
      })), { onConflict: 'id' }),
      sbClient.from('kms_checklists').upsert(state.checklists.map(c => ({
        id: c.id, freq: c.freq, category: c.category, title: c.title, done: !!c.done,
        done_by: c.done_by || '', done_at: c.done_at || '', priority_carryover: !!c.priority_carryover
      })), { onConflict: 'id' }),
      sbClient.from('kms_users').upsert((state.users || []).filter(u => u && !(state._deletedUserIds || []).includes(String(u.id))) /* __filteredUsersForSync */.map(u => ({
        id: u.id, name: u.name, role: normalizeRole(u.role), initials: u.initials, active: u.active !== false,
        onboarding_completed: !!u.onboarding_completed, completed_training_ids: u.completed_training_ids || [],
        email: u.email || ''
      })), { onConflict: 'id' }),
      sbClient.from('kms_announcements').upsert(state.announcements.map(a => ({
        id: a.id, priority: a.priority, title: a.title, body: a.body, alert_at: a.alert_at || '', repeat_rule: a.repeat_rule || 'none',
        repeat_days: a.repeat_days || [], expires_at: a.expires_at || '', author: a.author || '',
        dismissed_by: a.dismissed_by || {}, created_at: a.created_at
      })), { onConflict: 'id' })
    ]);
    const todayLog = state.safetyLogs[localDateStr()];
    if (todayLog) {
      await sbClient.from('kms_safety_logs').upsert({
        log_date: localDateStr(), temps: todayLog.temps || {}, cleaning: todayLog.cleaning || {},
        logged_by: todayLog.logged_by || getActiveUser().name, updated_at: new Date().toISOString()
      }, { onConflict: 'log_date' });
    }
    if (state.messages.length) {
      await sbClient.from('kms_messages').upsert(state.messages.slice(-50).map(m => ({
        id: m.id, sender_id: m.sender_id, sender_name: m.sender_name, sender_role: m.sender_role,
        recipient_id: m.recipient_id || 'ALL', recipient_name: m.recipient_name || 'Everyone',
        priority: m.priority || 'normal', body: m.body, created_at_ms: m.created_at_ms, timestamp_label: m.timestamp_label
      })), { onConflict: 'id' });
    }
    if (state.activityLogs && state.activityLogs.length) {
      await sbClient.from('kms_activity_logs').upsert(state.activityLogs.slice(0, 120).map(a => ({
        id: a.id, actor_name: a.actor_name || 'System', actor_role: a.actor_role || '',
        category: a.category || 'ACTION', detail: a.detail || '',
        timestamp_label: a.timestamp_label || '', created_at_ms: Math.round(Number(a.created_at_ms) || Date.now())
      })), { onConflict: 'id' });
    }
    if (state.blindAudits && state.blindAudits.length) {
      await sbClient.from('kms_blind_audits').upsert(state.blindAudits.slice(0, 60).map(a => ({
        id: a.id, audit_date: a.audit_date, auditor: a.auditor || 'Unknown', zone: a.zone || 'ALL', rows: a.rows || []
      })), { onConflict: 'id' });
    }
    const { error: lastErr } = await sbClient.from('kms_settings').upsert({
      key: 'suggestions',
      value: {
        recipeSuggestions: (state.recipeSuggestions || []).slice(0, 50),
        menuSuggestions: (state.menuSuggestions || []).slice(0, 50),
        donations: (state.donations || []).slice(0, 200),
        deletedPoIds: Array.from(new Set(state._deletedPoIds || [])).slice(-500), deletedUserIds: state._deletedUserIds || []
      },
      updated_at: new Date().toISOString()
    }, { onConflict: 'key' });
    if (lastErr) { if (userChangeCanFlag()) markPendingSync(true); return false; }
    return true;
  } catch (e) { if (userChangeCanFlag()) markPendingSync(true); return false; }
}

let sbRealtimeChannel = null;
let sbRefreshTimer = null;
let sbRefreshing = false;

export async function refreshFromCloud() {
  if (!sbClient || sbRefreshing) return;
  sbRefreshing = true;
  try {
    let { data: invData, error } = await sbClient.from('kms_inventory_items').select('*');
    if (error) {
      offlineConfirmed = true;
      syncStatus = 'local';
      updateSyncUI();
      return;
    }
    offlineConfirmed = false;
    if (hasPendingSync() && invData && invData.length > 0) {
      // Back online with offline edits: upload them before reading the cloud copy.
      syncStatus = 'live';
      updateSyncUI();
      if (await syncToSupabase()) markPendingSync(false);
      const again = await sbClient.from('kms_inventory_items').select('*');
      if (!again.error && again.data) invData = again.data;
    }
    if (invData && invData.length > 0) {
      const [recR, mpR, poR, txAll, tagR, chkR, usrR, annR, msgR, safR, actR, setR, audR] = await Promise.all([
        sbClient.from('kms_recipes').select('*'),
        sbClient.from('kms_menu_plan').select('*'),
        sbClient.from('kms_purchase_orders').select('*'),
        fetchAllRows('kms_transactions', 'created_at', 3000),
        sbClient.from('kms_storage_tags').select('*'),
        sbClient.from('kms_checklists').select('*'),
        sbClient.from('kms_users').select('*'),
        sbClient.from('kms_announcements').select('*'),
        sbClient.from('kms_messages').select('*').order('created_at_ms', { ascending: true }).limit(50),
        sbClient.from('kms_safety_logs').select('*'),
        sbClient.from('kms_activity_logs').select('*').order('created_at_ms', { ascending: false }).limit(150),
        sbClient.from('kms_settings').select('*').eq('key', 'suggestions'),
        sbClient.from('kms_blind_audits').select('*').order('created_at', { ascending: false }).limit(60)
      ]);
      state.items = invData.map(normalizeInventoryItem);
      if (recR.data && recR.data.length) state.recipes = recR.data.map(normalizeRecipe);
      sanitizeLoadedState();
      if (mpR.data && mpR.data.length) state.menuPlan = dedupeMenuPlanEntries(mpR.data);
      if (poR.data) {
        const svDeleted = (setR && setR.data && setR.data[0] && setR.data[0].value && Array.isArray(setR.data[0].value.deletedPoIds)) ? setR.data[0].value.deletedPoIds : [];
        const delSet = new Set([...(state._deletedPoIds || []), ...svDeleted]);
        state._deletedPoIds = Array.from(delSet);
        const byPo = new Map();
        (state.purchaseOrders || []).forEach(p => { if (p && p.id && !delSet.has(p.id)) byPo.set(p.id, p); });
        (poR.data || []).forEach(p => {
          if (!p || !p.id || delSet.has(p.id)) return;
          const loc = byPo.get(p.id);
          if (!loc) byPo.set(p.id, { ...p, created_by: p.created_by || p.requested_by, created_at: p.created_at || p.requested_date });
        });
        state.purchaseOrders = Array.from(byPo.values());
      }
      if (txAll && txAll.length) {
        const byTx = new Map();
        [...txAll, ...(state.transactions || [])].forEach(t => { if (t && t.id && !byTx.has(t.id)) byTx.set(t.id, t); });
        state.transactions = Array.from(byTx.values()).sort((a, b) => String(b.created_at || b.tx_date || '').localeCompare(String(a.created_at || a.tx_date || '')));
      }
      if (audR && audR.data && audR.data.length) {
        const byAud = new Map();
        [...audR.data.map(a => ({ id: a.id, audit_date: a.audit_date, auditor: a.auditor, zone: a.zone, rows: a.rows || [] })), ...(state.blindAudits || [])]
          .forEach(a => { if (a && a.id && !byAud.has(a.id)) byAud.set(a.id, a); });
        state.blindAudits = Array.from(byAud.values()).sort((a, b) => String(b.audit_date || '').localeCompare(String(a.audit_date || '')));
      }
      if (tagR.data) state.storageTags = tagR.data;
      if (chkR.data && chkR.data.length) state.checklists = chkR.data;
      const _cloudDelUsers = (setR && setR.data && setR.data[0] && setR.data[0].value && Array.isArray(setR.data[0].value.deletedUserIds)) ? setR.data[0].value.deletedUserIds : [];
      state._deletedUserIds = [...new Set([...(state._deletedUserIds || []), ..._cloudDelUsers].map(String))].filter(id => id !== 'usr-1');
      const _delUsrSet = new Set(state._deletedUserIds);
      if (usrR.data && usrR.data.length) { state.users = (Array.isArray(usrR.data) ? usrR.data : []).filter(u => u && !_delUsrSet.has(String(u.id))); stripLocalPins(); state.cloudManaged = true; ensureOwnerIntegrity(); }
      if (annR.data) state.announcements = annR.data;
      if (msgR.data) state.messages = msgR.data;
      if (actR && actR.data && actR.data.length) {
        const byId = new Map();
        [...(state.activityLogs || []), ...actR.data].forEach(a => { if (a && a.id) byId.set(a.id, a); });
        state.activityLogs = Array.from(byId.values()).sort((a, b) => (Number(b.created_at_ms) || 0) - (Number(a.created_at_ms) || 0)).slice(0, 200);
      }
      if (setR && setR.data && setR.data[0] && setR.data[0].value) {
        const sv = setR.data[0].value;
        if (Array.isArray(sv.recipeSuggestions)) state.recipeSuggestions = sv.recipeSuggestions;
        if (Array.isArray(sv.menuSuggestions)) state.menuSuggestions = sv.menuSuggestions;
        if (Array.isArray(sv.deletedPoIds)) {
          state._deletedPoIds = Array.from(new Set([...(state._deletedPoIds || []), ...sv.deletedPoIds]));
        }
        if (Array.isArray(sv.donations)) {
          const byDon = new Map();
          [...sv.donations, ...(state.donations || [])].forEach(d => { if (d && d.id && !byDon.has(d.id)) byDon.set(d.id, d); });
          state.donations = Array.from(byDon.values());
        }
      }
      if (safR.data) {
        safR.data.forEach(s => { state.safetyLogs[s.log_date] = s; });
      }
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      try { localStorage.setItem(LAST_CLOUD_SYNC_KEY, new Date().toISOString()); } catch (e) {}
    } else {
      syncStatus = 'live';
      await syncToSupabase();
    }
    syncStatus = 'live';
    updateSyncUI();
    if (onStateRender) onStateRender();
  } catch (e) { console.warn('Cloud refresh retry:', e); if (sbClient) { syncStatus = 'live'; updateSyncUI(); } } finally {
    sbRefreshing = false;
  }
}

export function forceLiveStatus() {
  syncStatus = 'live';
  updateSyncUI();
}

export async function initSupabase() {
  if (!window.supabase || !window.supabase.createClient) {
    syncStatus = 'local';
    updateSyncUI();
    return;
  }
  if (!sbClient) {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  state.cloudManaged = true;
  stripLocalPins();
  if (syncStatus !== 'live') { syncStatus = 'connecting'; updateSyncUI(); }
  await refreshFromCloud();
  if (!sbRealtimeChannel && sbClient) {
    sbRealtimeChannel = sbClient.channel('kms_relational_live')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        clearTimeout(sbRefreshTimer);
        sbRefreshTimer = setTimeout(() => { refreshFromCloud(); }, 900);
      }).subscribe();
  }
}

// === SECTION 1: MASTER VENDOR CATALOG & PACK CONVERSION ENGINE ===
export const VENDOR_CATALOG = [
  // Jordan Banana — Canned #10 & Dry (Stockroom)
  { vendor: 'Jordan Banana', sku: 'JB-1042', cat: 'Canned & Dry', name: 'Chicken soup', aliases: ['chicken soup'], orderUnit: 'cs', packQty: 12, baseUnit: 'cans', casePrice: 38.40, singlePrice: 3.40 },
  { vendor: 'Jordan Banana', sku: 'JB-1088', cat: 'Canned & Dry', name: 'Kidney beans (small)', aliases: ['kidney beans'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 34.50, singlePrice: 6.10 },
  { vendor: 'Jordan Banana', sku: 'JB-1091', cat: 'Canned & Dry', name: 'Black beans (large)', aliases: ['black beans'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 35.90, singlePrice: 6.35 },
  { vendor: 'Jordan Banana', sku: 'JB-1104', cat: 'Canned & Dry', name: 'Tomato sauce', aliases: ['tomato sauce'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 48.00, singlePrice: 8.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1106', cat: 'Canned & Dry', name: 'Spaghetti sauce (large)', aliases: ['spaghetti sauce (large)'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 49.50, singlePrice: 8.75 },
  { vendor: 'Jordan Banana', sku: 'JB-1107', cat: 'Canned & Dry', name: 'Spaghetti sauce (small)', aliases: ['spaghetti sauce (small)'], orderUnit: 'cs', packQty: 24, baseUnit: 'cans', casePrice: 36.00, singlePrice: 1.65 },
  { vendor: 'Jordan Banana', sku: 'JB-1112', cat: 'Canned & Dry', name: 'Corn (small)', aliases: ['corn (small)', 'corn'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 46.95, singlePrice: 8.25 },
  { vendor: 'Jordan Banana', sku: 'JB-1115', cat: 'Canned & Dry', name: 'Green beans (small)', aliases: ['green beans (small)', 'green beans'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 49.50, singlePrice: 9.85 },
  { vendor: 'Jordan Banana', sku: 'JB-1120', cat: 'Canned & Dry', name: 'Mixed vegetables (small)', aliases: ['mixed vegetables'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 45.00, singlePrice: 8.00 },
  { vendor: 'Jordan Banana', sku: 'JB-1130', cat: 'Canned & Dry', name: 'Peaches (small)', aliases: ['peaches'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 56.70, singlePrice: 10.70 },
  { vendor: 'Jordan Banana', sku: 'JB-1131', cat: 'Canned & Dry', name: 'Pears', aliases: ['pears'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 58.00, singlePrice: 10.70 },
  { vendor: 'Jordan Banana', sku: 'JB-1132', cat: 'Canned & Dry', name: 'Pineapple', aliases: ['pineapple'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 54.00, singlePrice: 9.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1133', cat: 'Canned & Dry', name: 'Mixed fruit', aliases: ['mixed fruit'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 55.00, singlePrice: 9.75 },
  { vendor: 'Jordan Banana', sku: 'JB-1210', cat: 'Canned & Dry', name: 'Vanilla pudding', aliases: ['vanilla pudding'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 54.75, singlePrice: 9.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1211', cat: 'Canned & Dry', name: 'Butterscotch pudding', aliases: ['butterscotch pudding'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 54.75, singlePrice: 9.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1212', cat: 'Canned & Dry', name: 'Chocolate pudding', aliases: ['chocolate pudding'], orderUnit: 'cs', packQty: 6, baseUnit: 'cans', casePrice: 54.75, singlePrice: 9.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1240', cat: 'Canned & Dry', name: 'Mashed potatoes', aliases: ['mashed potatoes'], orderUnit: 'cs', packQty: 6, baseUnit: 'pouches', casePrice: 92.60, singlePrice: 15.80 },
  { vendor: 'Jordan Banana', sku: 'JB-1250', cat: 'Canned & Dry', name: 'Spaghetti', aliases: ['spaghetti'], orderUnit: 'cs', packQty: 20, baseUnit: 'boxes', casePrice: 34.00, singlePrice: 1.85 },
  { vendor: 'Jordan Banana', sku: 'JB-1251', cat: 'Canned & Dry', name: 'Macaroni', aliases: ['macaroni'], orderUnit: 'cs', packQty: 20, baseUnit: 'lb', casePrice: 34.00, singlePrice: 1.85 },
  { vendor: 'Jordan Banana', sku: 'JB-1252', cat: 'Canned & Dry', name: 'Egg noodles', aliases: ['egg noodles'], orderUnit: 'cs', packQty: 10, baseUnit: 'lb', casePrice: 34.00, singlePrice: 3.60 },
  // Jordan Banana — Freezer & Deli/Produce
  { vendor: 'Jordan Banana', sku: 'JB-1305', cat: 'Frozen Bakery', name: 'Biscuits', aliases: ['biscuits'], orderUnit: 'cs', packQty: 120, baseUnit: 'ea', casePrice: 36.00, singlePrice: 0.35 },
  { vendor: 'Jordan Banana', sku: 'JB-1410', cat: 'Frozen Proteins', name: 'Ground beef (hamburger)', aliases: ['ground beef'], orderUnit: 'ea', packQty: 10, baseUnit: 'lb', casePrice: 55.90, singlePrice: 55.90 },
  { vendor: 'Jordan Banana', sku: 'JB-1415', cat: 'Frozen Proteins', name: 'Hot dogs', aliases: ['hot dogs'], orderUnit: 'cs', packQty: 80, baseUnit: 'ea', casePrice: 56.30, singlePrice: 0.75 },
  { vendor: 'Jordan Banana', sku: 'JB-1420', cat: 'Frozen Proteins', name: 'Meatballs', aliases: ['meatballs'], orderUnit: 'cs', packQty: 160, baseUnit: 'ea', casePrice: 72.90, singlePrice: 0.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1422', cat: 'Frozen Proteins', name: 'Chicken nuggets', aliases: ['chicken nuggets'], orderUnit: 'cs', packQty: 10, baseUnit: 'lb', casePrice: 34.90, singlePrice: 3.75 },
  { vendor: 'Jordan Banana', sku: 'JB-1430', cat: 'Frozen Seafood', name: 'Fish sticks', aliases: ['fish sticks'], orderUnit: 'cs', packQty: 20, baseUnit: 'lb', casePrice: 106.50, singlePrice: 5.60 },
  { vendor: 'Jordan Banana', sku: 'JB-1445', cat: 'Frozen Pasta', name: 'Ravioli (cheese)', aliases: ['ravioli'], orderUnit: 'cs', packQty: 10, baseUnit: 'lb', casePrice: 32.50, singlePrice: 3.50 },
  { vendor: 'Jordan Banana', sku: 'JB-1502', cat: 'Deli & Catch-Weight', name: 'Sliced ham', aliases: ['sliced ham', 'deli ham'], orderUnit: 'lb', packQty: 1, baseUnit: 'lb', casePrice: 5.30, singlePrice: 5.30, catchWeight: true },
  { vendor: 'Jordan Banana', sku: 'JB-1610', cat: 'Cheese & Cooler', name: 'Shredded cheese', aliases: ['shredded cheese'], orderUnit: 'cs', packQty: 6, baseUnit: 'bags', casePrice: 76.95, singlePrice: 13.25 },
  { vendor: 'Jordan Banana', sku: 'JB-1612', cat: 'Cheese & Cooler', name: 'Parmesan cheese', aliases: ['parmesan cheese'], orderUnit: 'ea', packQty: 1, baseUnit: 'bags', casePrice: 25.85, singlePrice: 25.85 },
  { vendor: 'Jordan Banana', sku: 'JB-2025', cat: 'Fresh Produce', name: 'Celery 30 Sleeve', aliases: ['celery'], orderUnit: 'cs', packQty: 30, baseUnit: 'ea', casePrice: 64.00, singlePrice: 1.80 },
  // Marberger Dairy — Weekly Cooler & Fluid Dairy
  { vendor: 'Marberger Dairy', sku: 'MD-101', cat: 'Fluid Milk', name: 'Milk', aliases: ['milk', 'white milk'], orderUnit: 'crates', packQty: 4, baseUnit: 'gal', casePrice: 16.80, singlePrice: 4.35 },
  { vendor: 'Marberger Dairy', sku: 'MD-102', cat: 'Fluid Milk', name: 'Chocolate milk', aliases: ['chocolate milk'], orderUnit: 'crates', packQty: 50, baseUnit: 'ea', casePrice: 18.50, singlePrice: 0.40 },
  { vendor: 'Marberger Dairy', sku: 'MD-201', cat: 'Beverages', name: 'Lemonade', aliases: ['lemonade'], orderUnit: 'crates', packQty: 4, baseUnit: 'gal', casePrice: 12.40, singlePrice: 3.25 },
  { vendor: 'Marberger Dairy', sku: 'MD-202', cat: 'Beverages', name: 'Iced tea', aliases: ['iced tea'], orderUnit: 'crates', packQty: 4, baseUnit: 'gal', casePrice: 12.40, singlePrice: 3.25 },
  { vendor: 'Marberger Dairy', sku: 'MD-301', cat: 'Cultured Dairy', name: 'Yogurt', aliases: ['yogurt'], orderUnit: 'cs', packQty: 12, baseUnit: 'pieces', casePrice: 18.00, singlePrice: 1.60 },
  { vendor: 'Marberger Dairy', sku: 'MD-302', cat: 'Cultured Dairy', name: 'Cottage cheese', aliases: ['cottage cheese'], orderUnit: 'cs', packQty: 6, baseUnit: 'pieces', casePrice: 21.00, singlePrice: 3.75 },
  { vendor: 'Marberger Dairy', sku: 'MD-303', cat: 'Butter & Spreads', name: 'Block butter', aliases: ['block butter', 'butter'], orderUnit: 'cs', packQty: 36, baseUnit: 'pieces', casePrice: 118.00, singlePrice: 3.45 }
];

export function matchCatalogItem(q, vendor) {
  const s = String(q || '').toLowerCase().trim();
  if (!s) return null;
  return VENDOR_CATALOG.find(c =>
    (!vendor || c.vendor === vendor) &&
    (c.sku.toLowerCase() === s || c.name.toLowerCase() === s || (c.aliases || []).some(a => s === a || s.includes(a)))
  ) || null;
}

export function getWholesaleBenchmark(item) {
  const text = `${item?.name || ''} ${item?.zone || ''} ${item?.category || ''}`.toLowerCase();
  const unit = String(item?.unit || 'cs').toLowerCase();
  const isCase = /cs|case|box|flat|tub|jug|bag/.test(unit);
  if (/beef|chicken|turkey|pork|ham|sausage|bacon|fish|tuna|meat/.test(text)) return isCase ? 68.00 : 4.25;
  if (/milk|cream|butter|cheese|yogurt|sour cream|cottage|egg|dairy/.test(text)) return isCase ? 36.00 : 3.25;
  if (/lettuce|tomato|potato|onion|carrot|pepper|apple|banana|orange|fruit|produce|greens|salad|celery|broccoli/.test(text)) return isCase ? 28.00 : 1.85;
  if (/bread|roll|bun|bagel|tortilla|bakery|pastry/.test(text)) return isCase ? 22.00 : 2.75;
  if (/can|sauce|soup|beans|corn|peas|paste|broth|oil|vinegar|sugar|flour|rice|pasta|oats|cereal|spice/.test(text)) return isCase ? 32.00 : 2.50;
  if (/paper|cup|plate|bowl|napkin|foil|wrap|glove|towel|soap|bleach|sanitizer|trash|bag/.test(text)) return isCase ? 34.00 : 4.50;
  return isCase ? 30.00 : 3.00;
}

export function getEffectiveUnitPrice(item) {
  const saved = Number(item?.unit_price || 0);
  if (saved > 0) return { price: saved, isWholesaleEst: false };
  const cat = matchCatalogItem(item?.sku) || matchCatalogItem(item?.name);
  if (cat) {
    const packQty = cat.packQty || 1;
    const isCaseUnit = /cs|case|box/.test(String(item?.unit || '').toLowerCase());
    const p = isCaseUnit ? Number(cat.casePrice || 0) : Number((cat.casePrice / packQty).toFixed(2));
    if (p > 0) return { price: p, isWholesaleEst: false };
  }
  return { price: getWholesaleBenchmark(item), isWholesaleEst: true };
}

export function getCatalogMetaForItem(item) {
  const cat = matchCatalogItem(item?.sku) || matchCatalogItem(item?.name);
  const vendor = cat?.vendor || (/milk|lemonade|tea|yogurt|butter|cottage/i.test(item?.name || '') ? 'Marberger Dairy' : 'Jordan Banana');
  const packQty = cat?.packQty || 1;
  const orderUnit = cat?.orderUnit || item?.unit || 'cs';
  const eff = getEffectiveUnitPrice(item);
  const saved = Number(item?.unit_price || 0);
  const casePrice = saved > 0 ? Number((saved * packQty).toFixed(2)) : (cat?.casePrice || Number((eff.price * packQty).toFixed(2)));
  const unitPrice = saved > 0 ? saved : (cat ? Number((cat.casePrice / packQty).toFixed(2)) : eff.price);
  return {
    sku: cat?.sku || item?.sku || '—',
    vendor,
    cat: cat?.cat || item?.zone || 'General',
    orderUnit,
    packQty,
    baseUnit: item?.unit || cat?.baseUnit || 'ea',
    casePrice,
    singlePrice: cat?.singlePrice || unitPrice,
    unitPrice,
    isWholesaleEst: saved <= 0 && !cat,
    catchWeight: !!cat?.catchWeight
  };
}


// === SECTION 2: COMMITTED STOCK & ROLLOVER CALCULATION ===
export function requestedOrderQty(itemId) {
  return (state.purchaseOrders || [])
    .filter(p => p.status === 'requested')
    .reduce((sum, p) => sum + (p.lines || []).reduce((s, l) => {
      if (l.isFee) return s;
      const match = String(l.item_id || '') === String(itemId);
      if (!match) return s;
      return s + (Number(l.qty || 0) * Number(l.packQty || 1));
    }, 0), 0);
}

export function committedAndNetAvailable(item, dayList) {
  const dd = demandForDays(dayList);
  const committed = Number((dd[item.id] || 0).toFixed(2));
  const inTransit = Number(onOrderQty(item.id) || 0);
  const inRequest = Number(requestedOrderQty(item.id) || 0);
  const onHand = Number(item.on_hand || 0);
  const netAvailable = Number((onHand + inTransit + inRequest - committed).toFixed(2));
  return { onHand, inTransit, inRequest, committed, netAvailable };
}

// === ACCURATE MULTI-VARIABLE ORDER SUGGESTION ENGINE (MENU BOM + BURN RATE + SAFETY PAR) ===
export function getDailyItemBurnRate(itemId, lookbackDays = 45) {
  const cutoff = addDays(localDateStr(), -lookbackDays);
  const txs = (state.transactions || []).filter(t =>
    String(t.item_id) === String(itemId) &&
    ['USE', 'STORE_USE', 'WASTE'].includes(t.tx_type) &&
    String(t.tx_date || '').slice(0, 10) >= cutoff
  );
  if (!txs.length) return 0;
  const totalUsed = txs.reduce((s, t) => s + Math.abs(Number(t.qty || 0)), 0);
  const activeServiceDays = Math.max(1, serviceDaysBetween(cutoff, localDateStr()).length);
  return totalUsed / activeServiceDays;
}

// === STANDARD_SHELF_LIFE_AND_EXPIRATION_HELPERS ===
export function getStandardShelfLifeDays(itemOrMeta) {
  const it = itemOrMeta || {};
  const label = String((it.name || "") + " " + (it.cat || it.category || "") + " " + (it.location || "") + " " + (it.zone || "")).toLowerCase();
  if (/freezer/.test(label)) return 90;
  if (/produce|salad|lettuce|celery|banana|apple|tomato|berry|berries|herb|fresh/.test(label)) return 5;
  if (/cooler|dairy|milk|yogurt|cheese|cream|butter|ham|deli|meat|poultry|fish|turkey|hot dog|sausage/.test(label)) return 7;
  return 180;
}
export function getItemExpirationInfo(item) {
  const today = localDateStr();
  if (!item || Number(item.on_hand || 0) <= 0) {
    return { expDate: "", daysLeft: null, expiringSoon: false, expired: false, shelfLifeDays: getStandardShelfLifeDays(item) };
  }
  const meta = typeof getCatalogMetaForItem === "function" ? getCatalogMetaForItem(item) : {};
  const shelfLifeDays = Number(item.shelf_life_days || getStandardShelfLifeDays({ ...item, cat: meta.cat }));
  let expDate = String(item.exp_date || "").slice(0, 10);
  if (!expDate && Array.isArray(state.transactions)) {
    const recTx = state.transactions
      .filter(t => t && String(t.item_id) === String(item.id) && String(t.tx_type || "").toUpperCase() === "RECEIVE" && !t.cleared)
      .sort((a, b) => String(b.tx_date || b.created_at || "").localeCompare(String(a.tx_date || a.created_at || "")))[0];
    if (recTx) {
      expDate = String(recTx.exp_date || addDays(String(recTx.tx_date || today).slice(0, 10), shelfLifeDays)).slice(0, 10);
    }
  }
  if (!expDate) expDate = addDays(today, shelfLifeDays);
  const daysLeft = Math.round((new Date(expDate + "T12:00:00") - new Date(today + "T12:00:00")) / 86400000);
  return { expDate, daysLeft, expired: daysLeft < 0, expiringSoon: daysLeft >= 0 && daysLeft <= 7, shelfLifeDays };
}
export function applyStandardExpirationOnReceive(item, qtyReceived, recDateStr) {
  const baseDate = String(recDateStr || localDateStr()).slice(0, 10);
  const meta = typeof getCatalogMetaForItem === "function" ? getCatalogMetaForItem(item) : {};
  const shelfDays = Number((item && item.shelf_life_days) || getStandardShelfLifeDays({ ...item, cat: meta.cat }));
  const expDate = addDays(baseDate, shelfDays);
  if (item) { item.shelf_life_days = shelfDays; item.exp_date = expDate; }
  const zone = String((item && item.location) || meta.zone || "Stockroom");
  if (/cooler|freezer|produce/i.test(zone + " " + (meta.cat || ""))) {
    state.storageTags = Array.isArray(state.storageTags) ? state.storageTags : [];
    state.storageTags.push({
      id: "tag-po-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      item_name: (item && item.name) || "Received Item",
      qty_label: String(qtyReceived) + " " + String(((item && item.unit) || meta.baseUnit || "ea")),
      zone: zone,
      tag_category: /salad/i.test((item && item.name) || "") ? "SALAD_BAR" : "INVENTORY_PO",
      prep_date: baseDate,
      use_by_date: addDays(baseDate, Math.min(7, shelfDays)),
      status: "STORED",
      created_by: (typeof getActiveUser === "function" && getActiveUser() && getActiveUser().name) || "Receiving"
    });
  }
  return { expDate, shelfDays };
}

// === ADAPTIVE_LEARNING_PAR_ENGINE ===
export function getItemRecentUsageRate(itemId, lookbackDays = 30) {
  const today = localDateStr();
  const cutoff = addDays(today, -Math.max(7, Number(lookbackDays || 30)));
  const txs = Array.isArray(state.transactions) ? state.transactions : [];
  let totalUsed = 0;
  let txCount = 0;

  for (const t of txs) {
    if (!t || String(t.item_id) !== String(itemId)) continue;
    const tp = String(t.tx_type || '').toUpperCase();
    // Only count real consumption (not waste/drops or receives)
    if (!['USE', 'STORE_USE', 'SERVE', 'SERVED', 'DEDUCT', 'COOK', 'OUT'].includes(tp)) continue;
    const ds = String(t.tx_date || t.created_at || '').slice(0, 10);
    if (ds && ds < cutoff) continue;
    const q = Math.abs(Number(t.qty || 0));
    if (q > 0) {
      totalUsed += q;
      txCount++;
    }
  }

  const dailyRate = totalUsed / Math.max(1, lookbackDays);
  return {
    totalUsed: Math.round(totalUsed * 100) / 100,
    txCount,
    dailyRate: Math.round(dailyRate * 1000) / 1000,
    weeklyRate: Math.round(dailyRate * 7 * 100) / 100,
    monthlyRate: Math.round(dailyRate * 30 * 100) / 100
  };
}

export function computeAdaptivePar(item, windowDays = 7, precomputedMenuDemandMap = null) {
  if (!item || item.discontinued) return { par: 0, menuNeed: 0, burnNeed: 0, mode: 'unused' };
  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

  // Respect explicit manager-locked par overrides
  if (item.par_locked && Number(item.par || 0) >= 0) {
    return {
      par: round2(item.par),
      menuNeed: precomputedMenuDemandMap ? round2(precomputedMenuDemandMap[item.id] || 0) : 0,
      burnNeed: 0,
      mode: 'locked'
    };
  }

  let menuNeed = 0;
  if (precomputedMenuDemandMap) {
    menuNeed = round2(precomputedMenuDemandMap[item.id] || 0);
  } else {
    const today = localDateStr();
    const days = serviceDaysBetween(today, addDays(today, windowDays === 1 ? 4 : windowDays));
    const useDays = windowDays === 1 ? days.slice(0, 1) : days;
    const dMap = demandForDays(useDays);
    menuNeed = round2(dMap[item.id] || 0);
  }

  const usage = getItemRecentUsageRate(item.id, 30);
  const meta = getCatalogMetaForItem(item);
  const isPerishable = /produce|dairy|milk|deli|fresh|cooler/i.test((meta.cat || '') + ' ' + (item.location || ''));
  const effBurnDays = (windowDays === 30 && isPerishable) ? 7 : windowDays;
  const burnNeed = round2(usage.dailyRate * effBurnDays);

  // If neither scheduled on upcoming menus nor used in the last 30 days, adaptive par is 0 (do NOT suggest ordering!)
  if (menuNeed <= 0 && burnNeed <= 0) {
    return { par: 0, menuNeed: 0, burnNeed: 0, mode: 'adaptive-idle' };
  }

  // Active item: cover the higher of upcoming menu demand or recent burn rate, plus a light 10% buffer when active
  const baseNeed = Math.max(menuNeed, burnNeed);
  const adaptiveTarget = round2(baseNeed * 1.1);
  return {
    par: adaptiveTarget,
    menuNeed,
    burnNeed,
    mode: menuNeed > 0 && burnNeed > 0 ? 'menu+usage' : (menuNeed > 0 ? 'menu' : 'usage')
  };
}

export function syncAdaptivePars(windowDays = 7) {
  if (!Array.isArray(state.items)) return 0;
  const today = localDateStr();
  const days = serviceDaysBetween(today, addDays(today, windowDays === 1 ? 4 : windowDays));
  const useDays = windowDays === 1 ? days.slice(0, 1) : days;
  const menuDemandMap = demandForDays(useDays);
  let updated = 0;

  state.items.forEach(item => {
    if (!item || item.discontinued || item.par_locked) return;
    const res = computeAdaptivePar(item, windowDays, menuDemandMap);
    if (Number(item.par || 0) !== res.par) {
      item.par = res.par;
      item._parMode = res.mode;
      updated++;
    } else {
      item._parMode = res.mode;
    }
  });
  return updated;
}

export function computeAccurateOrderSuggestions(hz = 7) {
  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const today = localDateStr();
  const windowEnd = addDays(today, hz === 1 ? 4 : hz);
  const allDays = serviceDaysBetween(today, windowEnd);
  const useDays = hz === 1 ? allDays.slice(0, 1) : allDays;
  const plannedDays = useDays.filter(ds => {
    const mp = (state.menuPlan || []).find(m => m.service_date === ds && m.status !== "SERVED" && m.status !== "CLOSED");
    return Boolean(mp && mp.recipe_id);
  });
  const menuDemandMap = demandForDays(plannedDays);
  return (state.items || []).filter(x => x && !x.discontinued).map(x => {
    const meta = getCatalogMetaForItem(x);
    const adaptive = computeAdaptivePar(x, hz, menuDemandMap);
    const menuNeed = round2(menuDemandMap[x.id] || 0);
    const burnNeed = round2(adaptive.burnNeed || 0);
    const onHand = round2(x.on_hand || 0);
    const inTransit = round2(onOrderQty(x.id) || 0);
    const available = round2(onHand + inTransit);
    const expInfo = getItemExpirationInfo(x);
    const expiringSoon = Boolean(expInfo.expiringSoon && onHand > 0);
    const expLabel = expiringSoon ? (expInfo.daysLeft === 0 ? "FIFO: Expires Today" : "FIFO: Exp in " + expInfo.daysLeft + "d") : "";
    const requiredTotal = x.par_locked ? round2(Math.max(menuNeed, Number(x.par || 0))) : round2(Math.max(menuNeed, burnNeed));
    if (requiredTotal <= 0) return null;
    if (expiringSoon && available >= requiredTotal) return null;
    const deficit = round2(requiredTotal - available);
    if (deficit <= 0.01) return null;
    const packQty = Math.max(1, Number(meta.packQty || 1));
    const orderQty = Math.max(1, Math.ceil(deficit / packQty));
    const unitPrice = Number(meta.casePrice || meta.unitPrice || x.unit_price || 0);
    const baseReason = x.par_locked ? "Manual Par" : (menuNeed > 0 && burnNeed > 0 ? "Menu + Usage" : (menuNeed > 0 ? "Planned Menu" : "30d Usage Burn"));
    const reason = expLabel ? (baseReason + " · " + expLabel) : baseReason;
    return {
      itemId: x.id, sku: meta.sku || x.sku || "STK", cat: meta.cat || x.location || "General",
      vendor: meta.vendor || (/milk|lemonade|tea|yogurt|butter/i.test(x.name || "") ? "Marberger Dairy" : "Jordan Banana"),
      name: x.name, onHand, inTransit, committed: menuNeed, burnNeed, parTarget: requiredTotal, deficit,
      reason, expiringSoon, expDate: expInfo.expDate, daysToExp: expInfo.daysLeft,
      baseUnit: meta.baseUnit || x.unit || "ea", orderQty, unit: meta.orderUnit || x.unit || "cs", packQty, unitPrice
    };
  }).filter(Boolean);
}


// === SMART WEEKLY DIGEST + URGENT / CHRONIC ESCALATION ENGINE ===
export function getAlertConfig() {
  state.alertConfig = Object.assign({
    autoSendEnabled: false,
    testRecipients: '',
    weeklyDigestEnabled: true,
    digestDay: 5,
    urgentHaccpEnabled: true,
    urgent86Enabled: true,
    chronicMissThreshold: 2,
    thirdFridayReminderEnabled: true
  }, state.alertConfig || {});
  return state.alertConfig;
}

export function isThirdFriday(dateStr = localDateStr()) {
  const d = new Date(dateStr + 'T12:00:00');
  if (d.getDay() !== 5) return false;
  const dayOfMonth = d.getDate();
  return dayOfMonth >= 15 && dayOfMonth <= 21;
}

export function buildWeeklyExecutiveDigest(today = localDateStr()) {
  const weekStart = addDays(today, -6);
  const inWeek = (ds) => { const s = String(ds || '').slice(0, 10); return s >= weekStart && s <= today; };

  const servedDays = (state.menuPlan || []).filter(m => m && m.status === 'SERVED' && inWeek(m.service_date));
  const meals = servedDays.reduce((s, m) => s + Number(m.served_portions || 0), 0);

  let checks = 0, fails = 0;
  Object.keys(state.safetyLogs || {}).filter(inWeek).forEach(d => {
    const t = (state.safetyLogs[d] && state.safetyLogs[d].temps) || {};
    TEMP_CHECKS.forEach((c, i) => {
      if (t[i] === undefined || t[i] === null || t[i] === '') return;
      checks++;
      if (c[1] === 'max' ? Number(t[i]) > c[2] : Number(t[i]) < c[2]) fails++;
    });
  });

  const lowItems = (state.items || []).filter(x => x && !x.discontinued && itemStatus(x) !== 'OK');
  const openPOs = (state.purchaseOrders || []).filter(p => p && p.status !== 'closed');
  const pendingRecipes = (state.recipeSuggestions || []).filter(s => s && s.status === 'PENDING');
  const missedChecklists = (state.checklists || []).filter(c => c && !c.done);

  const subject = `[SA Butler KMS] Weekly Kitchen Digest (${weekStart} to ${today})`;
  const text = [
    `THE SALVATION ARMY — BUTLER, PA COMMUNITY MEALS`,
    `WEEKLY OPERATIONS & COMPLIANCE DIGEST (${weekStart} to ${today})`,
    `------------------------------------------------------------`,
    `• Service Impact: ${meals} hot meals served across ${servedDays.length} service day(s).`,
    `• Food Safety (HACCP): ${checks ? Math.round(((checks - fails) / checks) * 100) + '% pass rate (' + checks + ' checks, ' + fails + ' flagged)' : 'No temp checks logged this week'}.`,
    `• Inventory Status: ${lowItems.length} item(s) below Par${lowItems.length ? ' (' + lowItems.slice(0, 5).map(x => x.name).join(', ') + ')' : ''}.`,
    `• Purchasing & Approvals: ${openPOs.length} active PO(s) • ${pendingRecipes.length} recipe suggestion(s) awaiting review.`,
    `• Open Checklist Items: ${missedChecklists.length} unchecked task(s).`,
    `------------------------------------------------------------`,
    `Note: Routine reports are consolidated into this Friday digest. Urgent HACCP violations, imminent menu 86s, or items missed 2+ service days in a row trigger immediate alerts.`
  ].join('\n');

  return { key: `weekly-digest-${today}`, priority: 'digest', subject, text };
}

export function evaluateSmartAlertTriggers(today = localDateStr()) {
  const cfg = getAlertConfig();
  const alerts = [];
  const dObj = new Date(today + 'T12:00:00');
  const dow = dObj.getDay();

  // 1. URGENT: Out-of-range HACCP temperatures logged today
  if (cfg.urgentHaccpEnabled) {
    const todayTemps = (state.safetyLogs && state.safetyLogs[today] && state.safetyLogs[today].temps) || {};
    const badTemps = [];
    TEMP_CHECKS.forEach((c, i) => {
      const val = todayTemps[i];
      if (val === undefined || val === null || val === '') return;
      const num = Number(val);
      const out = c[1] === 'max' ? num > c[2] : num < c[2];
      if (out) badTemps.push(`${c[0]}: ${num}°F (Limit: ${c[1] === 'max' ? '≤' : '≥'}${c[2]}°F)`);
    });
    if (badTemps.length) {
      alerts.push({
        key: `urgent-haccp-${today}-${badTemps.join('|')}`,
        priority: 'urgent',
        label: 'URGENT HACCP Temp Violation',
        subject: `[URGENT HACCP ALERT] Out-of-Range Temperature — ${today}`,
        text: `IMMEDIATE ACTION REQUIRED — The Salvation Army Butler Kitchen (${today}):\n\nOut-of-range temperature(s) recorded:\n• ${badTemps.join('\n• ')}\n\nVerify equipment calibration, move TCS food to safe cold/hot holding, and log corrective action in Temps & Cleaning.`
      });
    }
  }

  // 2. URGENT: Imminent "86" shortage (0 on hand for next 2 service days)
  if (cfg.urgent86Enabled) {
    const next2 = serviceDaysBetween(today, addDays(today, 6)).slice(0, 2);
    const dd2 = demandForDays(next2);
    const zeroItems = (state.items || []).filter(x => x && !x.discontinued && (dd2[x.id] || 0) > 0 && Number(x.on_hand || 0) <= 0 && Number(onOrderQty(x.id) || 0) <= 0);
    if (zeroItems.length) {
      alerts.push({
        key: `urgent-86-${today}-${zeroItems.map(x => x.id).join(',')}`,
        priority: 'urgent',
        label: 'URGENT Menu 86 Shortage',
        subject: `[URGENT 86 ALERT] Zero Stock for Upcoming Scheduled Menu (${today})`,
        text: `IMMEDIATE RESTOCK / MENU SUBSTITUTION NEEDED:\n\nThe following scheduled recipe ingredient(s) have 0 on hand and no open PO for the next 2 service days:\n• ${zeroItems.map(x => `${x.name} (Need ${dd2[x.id]} ${x.unit})`).join('\n• ')}`
      });
    }
  }

  // 3. CHRONIC MISS ESCALATION: Track consecutive service days with unlogged temps or missed daily checklists
  state.alertTracker = state.alertTracker || { lastEvalDate: '', consecutiveTempMissDays: 0, checklistMissStreaks: {} };
  const isServiceDay = [1, 2, 3, 5].includes(dow);
  if (isServiceDay && state.alertTracker.lastEvalDate !== today) {
    const prevServiceDay = serviceDaysBetween(addDays(today, -7), addDays(today, -1)).slice(-1)[0];
    if (prevServiceDay) {
      const prevTemps = (state.safetyLogs && state.safetyLogs[prevServiceDay] && state.safetyLogs[prevServiceDay].temps) || {};
      const hadAnyTemp = Object.values(prevTemps).some(v => v !== null && v !== '');
      state.alertTracker.consecutiveTempMissDays = hadAnyTemp ? 0 : (state.alertTracker.consecutiveTempMissDays || 0) + 1;

      (state.checklists || []).filter(c => c && c.freq === 'daily').forEach(c => {
        const streaks = state.alertTracker.checklistMissStreaks || {};
        streaks[c.id] = c.done ? 0 : (streaks[c.id] || 0) + 1;
        state.alertTracker.checklistMissStreaks = streaks;
      });
    }
    state.alertTracker.lastEvalDate = today;
  }

  const thresh = Number(cfg.chronicMissThreshold || 2);
  const chronicItems = [];
  if ((state.alertTracker.consecutiveTempMissDays || 0) >= thresh) {
    chronicItems.push(`HACCP Temperature Log unrecorded for ${state.alertTracker.consecutiveTempMissDays} consecutive service days`);
  }
  (state.checklists || []).filter(c => c && c.freq === 'daily').forEach(c => {
    const streak = (state.alertTracker.checklistMissStreaks || {})[c.id] || 0;
    if (streak >= thresh) {
      chronicItems.push(`Checklist task "${c.title}" missed ${streak} consecutive service days`);
    }
  });
  if (chronicItems.length) {
    alerts.push({
      key: `chronic-miss-${today}-${chronicItems.length}`,
      priority: 'escalation',
      label: `Chronic Miss Escalation (${thresh}+ Days)`,
      subject: `[ESCALATION] Repeated Missed Kitchen Tasks (${today})`,
      text: `REPEATED COMPLIANCE MISSES DETECTED (Threshold: ${thresh}+ consecutive service days):\n\n• ${chronicItems.join('\n• ')}\n\nPlease review shift wrap-up procedures with staff and volunteers.`
    });
  }

  // 4. HARD DEADLINE: 3rd Friday Monthly Order Reminder
  if (cfg.thirdFridayReminderEnabled && isThirdFriday(today)) {
    const hasRecentMonthlyPO = (state.purchaseOrders || []).some(p => p && String(p.created_at || p.requested_date || '') >= addDays(today, -5));
    if (!hasRecentMonthlyPO) {
      alerts.push({
        key: `3rd-friday-order-${today}`,
        priority: 'deadline',
        label: '3rd Friday Monthly Order Deadline',
        subject: `[ACTION DUE TODAY] 3rd Friday Monthly Pantry & Freezer Order (${today})`,
        text: `Today is the 3rd Friday of the month — the deadline to finalize and submit next month's Jordan Banana & Marberger Dairy order.\n\nOpen Orders & POs in the KMS to review the 30-day Menu BOM + Burn Rate suggestions and dispatch your Purchase Order.`
      });
    }
  }

  // 5. ROUTINE: Friday Weekly Executive Digest
  if (cfg.weeklyDigestEnabled && dow === Number(cfg.digestDay ?? 5)) {
    alerts.push({
      ...buildWeeklyExecutiveDigest(today),
      label: 'Friday Weekly Executive Digest'
    });
  }

  return alerts;
}

// Auto-connect Supabase immediately on module boot
const __autoBootSupabase = true;
setTimeout(() => { try { if (typeof initSupabase === "function") initSupabase(); } catch (_) {} }, 100);


// === RESET & LOAD EXACT 11-13 INVENTORY ===
export async function resetTo1113Inventory(pushCloud = true) {
  // Step 1: Wipe all current on-hand values to 0.00
  (state.items || []).forEach(it => { it.on_hand = 0; });

  // Step 2: Build the exact 76-item 11-13 master inventory
  const fresh1113 = buildSeedInventory();
  state.items = fresh1113;
  state.transactions = [];
  state.blindAudits = [];
  if (state.blindDraft) {
    state.blindDraft.counts = {};
    state.blindDraft.blankRowsByZone = {};
  }

  saveState();

  // Step 3: Replace cloud kms_inventory_items with the exact 11-13 list
  if (pushCloud && sbClient) {
    try {
      await sbClient.from("kms_inventory_items").delete().neq("id", "__none__");
      await syncToSupabase();
    } catch (e) {
      console.warn("Cloud 11-13 reset sync note:", e);
    }
  }
  if (onStateRender) onStateRender();
  return fresh1113.length;
}


// === DECEMBER 2026 MENU PLAN (DEC 1 – DEC 18 LAST SERVICE DAY) ===
export function loadDecember2026Menu(forceOverwrite = true) {
  const findRec = (kw) => {
    const r = (state.recipes || []).find(x => new RegExp(kw, 'i').test(x.name || ''));
    return r ? r.id : '';
  };
  const decEntries = [
    { id: 'mp-dec-01', service_date: '2026-12-01', recipe_id: findRec('spaghetti'), custom_title: 'Spaghetti & Meatballs, Breadsticks, Green Beans & Peaches', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-02', service_date: '2026-12-02', recipe_id: findRec('chili'), custom_title: 'Hearty Beef & Bean Chili, Cornbread, Sweet Corn & Chocolate Pudding', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-04', service_date: '2026-12-04', recipe_id: findRec('chicken'), custom_title: 'Crispy Chicken Patty Sandwiches, French Fries, Coleslaw & Mixed Fruit', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-07', service_date: '2026-12-07', recipe_id: findRec('goulash'), custom_title: 'Classic Beef Goulash, Garlic Bread, Roasted Carrots & Vanilla Pudding', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-08', service_date: '2026-12-08', recipe_id: findRec('penne|ziti|spaghetti'), custom_title: 'Baked Penne with Meat Sauce, Breadsticks, Mixed Vegetables & Apricots', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Cross-utilizes marinara/beef base' },
    { id: 'mp-dec-09', service_date: '2026-12-09', recipe_id: findRec('hot dog'), custom_title: 'All-Beef Hot Dogs, Pork & Beans, Tater Tots & Pears', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-11', service_date: '2026-12-11', recipe_id: findRec('ham'), custom_title: 'Baked Ham & Scalloped Potatoes, Biscuits, Green Beans & Pineapple', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-14', service_date: '2026-12-14', recipe_id: findRec('tuna'), custom_title: 'Tuna Noodle Casserole, Sliced Bread, Steamed Peas & Butterscotch Pudding', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-15', service_date: '2026-12-15', recipe_id: findRec('pierog'), custom_title: 'Pierogies & Meatballs, Dinner Roll, Mixed Vegetables & Peaches', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-16', service_date: '2026-12-16', recipe_id: findRec('sloppy|manwich'), custom_title: 'Classic Sloppy Joes, Hamburger Buns, Mashed Potatoes & Sweet Corn', menu_type: 'RECIPE', planned_portions: 65, status: 'PLANNED', circumstance: 'Normal Day', note: 'Daily Salad Bar + Milk / Iced Tea' },
    { id: 'mp-dec-18', service_date: '2026-12-18', recipe_id: findRec('turkey|thanksgiving'), custom_title: 'Holiday Roast Turkey Dinner (Last Dec Service Day), Mash, Stuffing, Green Beans & Cranberry', menu_type: 'RECIPE', planned_portions: 75, status: 'PLANNED', circumstance: 'Holiday Week', note: 'Final service day before Christmas break' },
    { id: 'mp-dec-21', service_date: '2026-12-21', recipe_id: '', custom_title: 'Closed — Christmas Holiday Break', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: 'Last service day was Dec 18' },
    { id: 'mp-dec-22', service_date: '2026-12-22', recipe_id: '', custom_title: 'Closed — Christmas Holiday Break', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
    { id: 'mp-dec-23', service_date: '2026-12-23', recipe_id: '', custom_title: 'Closed — Christmas Holiday Break', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
    { id: 'mp-dec-25', service_date: '2026-12-25', recipe_id: '', custom_title: 'Closed — Christmas Day', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
    { id: 'mp-dec-28', service_date: '2026-12-28', recipe_id: '', custom_title: 'Closed — Holiday Break', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
    { id: 'mp-dec-29', service_date: '2026-12-29', recipe_id: '', custom_title: 'Closed — Holiday Break', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
    { id: 'mp-dec-30', service_date: '2026-12-30', recipe_id: '', custom_title: 'Closed — Holiday Break', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' }
  ];

  state.menuPlan = state.menuPlan || [];
  let added = 0;
  decEntries.forEach(entry => {
    const idx = state.menuPlan.findIndex(m => m.service_date === entry.service_date);
    const full = { served_portions: null, logged_by: 'William Clark', ...entry };
    if (idx === -1) {
      state.menuPlan.push(full);
      added++;
    } else if (forceOverwrite) {
      state.menuPlan[idx] = { ...state.menuPlan[idx], ...full };
      added++;
    }
  });
  saveState();
  return added;
}



export const DECEMBER_STANDARD_RECIPES = [
  {
    id: 'rec-chicken-patty',
    name: 'Crispy Chicken Patty Sandwiches with French Fries',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 15,
    cook_min: 30,
    allergens: ['wheat', 'soy'],
    steps: [
      'Preheat convection ovens to 400°F; arrange frozen chicken patties in a single layer on parchment-lined sheet pans.',
      'Bake chicken patties 18–22 minutes until crispy and internal temperature reaches >=165°F.',
      'Bake French fries at 400°F for 18–20 minutes until golden; hold all hot items >=135°F and serve with Daily Salad Bar & Mixed Fruit.'
    ],
    ingredients: [
      { name: 'Chicken patties', qty: 65, unit: 'pieces', inv_id: 'item-60', stock_per_unit: 65, per100: 1.538 },
      { name: 'French fries', qty: 20, unit: 'lbs', inv_id: 'item-53', stock_per_unit: 30, per100: 1.026 },
      { name: 'Mayo', qty: 4, unit: 'cups', inv_id: 'item-35', stock_per_unit: 16, per100: 0.385 },
      { name: 'Mixed fruit', qty: 12, unit: 'cups', inv_id: 'item-10', stock_per_unit: 72, per100: 0.256 }
    ]
  },
  {
    id: 'rec-beef-goulash',
    name: 'Classic American Beef Goulash with Garlic Bread',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 20,
    cook_min: 40,
    allergens: ['wheat'],
    steps: [
      'Brown ground beef in tilt skillet or stockpot until internal temperature reaches >=155°F; drain excess fat.',
      'Stir in tomato sauce, chopped garlic, and beef stock; simmer 20 minutes.',
      'Boil macaroni until al dente, drain well, and fold into meat sauce. Simmer to >=165°F, hold >=135°F, and serve with breadsticks & vanilla pudding.'
    ],
    ingredients: [
      { name: 'Ground beef (hamburger)', qty: 15, unit: 'lbs', inv_id: 'item-56', stock_per_unit: 5, per100: 4.615 },
      { name: 'Macaroni', qty: 8, unit: 'lbs', inv_id: 'item-29', stock_per_unit: 20, per100: 0.615 },
      { name: 'Tomato sauce', qty: 24, unit: 'cups', inv_id: 'item-22', stock_per_unit: 8, per100: 4.615 },
      { name: 'Chopped garlic', qty: 4, unit: 'tbsp', inv_id: 'item-69', stock_per_unit: 32, per100: 0.192 },
      { name: 'Breadsticks', qty: 65, unit: 'pieces', inv_id: 'item-59', stock_per_unit: 65, per100: 1.538 },
      { name: 'Vanilla pudding', qty: 12, unit: 'cups', inv_id: 'item-13', stock_per_unit: 12, per100: 1.538 }
    ]
  },
  {
    id: 'rec-hot-dogs',
    name: 'All-Beef Hot Dogs & Baked Pork & Beans',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 15,
    cook_min: 30,
    allergens: ['wheat'],
    steps: [
      'Simmer or grill all-beef hot dogs until internal temperature reaches >=165°F; hold in steam table pans >=135°F.',
      'Heat pork & beans in hotel pans at 350°F for 25 minutes until bubbling (>=135°F).',
      'Bake tater tots at 400°F until crisp; serve with ketchup, mustard, and pears.'
    ],
    ingredients: [
      { name: 'Hot dogs', qty: 80, unit: 'pieces', inv_id: 'item-50', stock_per_unit: 80, per100: 1.538 },
      { name: 'Pork & beans (large)', qty: 24, unit: 'cups', inv_id: 'item-20', stock_per_unit: 12, per100: 3.077 },
      { name: 'Tater tots', qty: 20, unit: 'lbs', inv_id: 'item-54', stock_per_unit: 30, per100: 1.026 },
      { name: 'Ketchup (large)', qty: 4, unit: 'cups', inv_id: 'item-5', stock_per_unit: 16, per100: 0.385 },
      { name: 'Mustard (large)', qty: 2, unit: 'cups', inv_id: 'item-6', stock_per_unit: 16, per100: 0.192 },
      { name: 'Pears', qty: 12, unit: 'cups', inv_id: 'item-42', stock_per_unit: 12, per100: 1.538 }
    ]
  },
  {
    id: 'rec-baked-ham',
    name: 'Glazed Baked Ham & Scalloped Potatoes',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 25,
    cook_min: 60,
    allergens: ['milk', 'wheat'],
    steps: [
      'Thaw sliced ham in Walk-in cooler 24–48 hours ahead. Arrange in hotel pans with pineapple juice glaze and bake at 325°F to >=145°F.',
      'Prepare scalloped potatoes according to bulk pack instructions with milk and butter; bake until tender and >=165°F.',
      'Bake biscuits until golden and heat green beans to >=135°F; serve with pineapple.'
    ],
    ingredients: [
      { name: 'Sliced ham', qty: 18, unit: 'lbs', inv_id: 'item-47', stock_per_unit: 20, per100: 1.385 },
      { name: 'Scalloped potatos', qty: 3, unit: 'boxes', inv_id: 'item-0', stock_per_unit: 1, per100: 4.615 },
      { name: 'Biscuits', qty: 65, unit: 'pieces', inv_id: 'item-58', stock_per_unit: 65, per100: 1.538 },
      { name: 'Green beans (small)', qty: 18, unit: 'cups', inv_id: 'item-18', stock_per_unit: 72, per100: 0.385 },
      { name: 'Pineapple', qty: 12, unit: 'cups', inv_id: 'item-43', stock_per_unit: 12, per100: 1.538 }
    ]
  },
  {
    id: 'rec-tuna-casserole',
    name: 'Creamy Tuna Noodle Casserole',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 20,
    cook_min: 40,
    allergens: ['fish', 'milk', 'wheat'],
    steps: [
      'Boil egg noodles until al dente and drain well. Drain canned tuna thoroughly.',
      'Combine egg noodles, flaked tuna, condensed soup base, milk, and shredded cheese in greased hotel pans.',
      'Bake uncovered at 350°F for 30–35 minutes until bubbling and internal temperature reaches >=165°F; hold >=135°F.'
    ],
    ingredients: [
      { name: 'Tuna fish', qty: 6, unit: 'cans', inv_id: 'item-2', stock_per_unit: 1, per100: 9.231 },
      { name: 'Egg noodles', qty: 10, unit: 'lbs', inv_id: 'item-28', stock_per_unit: 10, per100: 1.538 },
      { name: 'Chicken soup', qty: 12, unit: 'cups', inv_id: 'item-45', stock_per_unit: 72, per100: 0.256 },
      { name: 'Shredded cheese', qty: 3, unit: 'lbs', inv_id: 'item-66', stock_per_unit: 5, per100: 0.923 },
      { name: 'Butterscotch pudding', qty: 12, unit: 'cups', inv_id: 'item-14', stock_per_unit: 12, per100: 1.538 }
    ]
  },
  {
    id: 'rec-pierogies-meatballs',
    name: 'Pierogies & Meatballs with Marinara',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 15,
    cook_min: 35,
    allergens: ['wheat', 'milk'],
    steps: [
      'Thaw meatballs overnight in Walk-in cooler; simmer in spaghetti sauce until internal temperature reaches >=165°F.',
      'Sauté or bake frozen pierogies with melted butter until tender and >=165°F.',
      'Steam mixed vegetables to >=135°F and serve with peaches.'
    ],
    ingredients: [
      { name: 'Pierogies', qty: 130, unit: 'pieces', inv_id: 'item-55', stock_per_unit: 130, per100: 1.538 },
      { name: 'Meatballs', qty: 130, unit: 'pieces', inv_id: 'item-63', stock_per_unit: 160, per100: 1.25 },
      { name: 'Spaghetti sauce (large)', qty: 18, unit: 'cups', inv_id: 'item-24', stock_per_unit: 72, per100: 0.385 },
      { name: 'Mixed vegetables (small)', qty: 18, unit: 'cups', inv_id: 'item-16', stock_per_unit: 72, per100: 0.385 },
      { name: 'Peaches (small)', qty: 12, unit: 'cups', inv_id: 'item-44', stock_per_unit: 72, per100: 0.256 }
    ]
  },
  {
    id: 'rec-sloppy-joes',
    name: 'Classic Beef Sloppy Joes & Mashed Potatoes',
    category: 'Main Entree',
    base_servings: 65,
    prep_min: 15,
    cook_min: 35,
    allergens: ['wheat', 'milk'],
    steps: [
      'Brown ground beef in tilt skillet to >=155°F; drain excess fat thoroughly.',
      'Stir in Manwich sloppy joe sauce and simmer 15 minutes until internal temperature reaches >=165°F.',
      'Prepare mashed potatoes with butter and milk; heat sweet corn to >=135°F and serve.'
    ],
    ingredients: [
      { name: 'Ground beef (hamburger)', qty: 15, unit: 'lbs', inv_id: 'item-56', stock_per_unit: 5, per100: 4.615 },
      { name: 'Manwich', qty: 2, unit: 'cans', inv_id: 'item-4', stock_per_unit: 1, per100: 3.077 },
      { name: 'Mashed potatos', qty: 2, unit: 'pouches', inv_id: 'item-30', stock_per_unit: 6, per100: 0.513 },
      { name: 'Corn (small)', qty: 18, unit: 'cups', inv_id: 'item-17', stock_per_unit: 72, per100: 0.385 },
      { name: 'Biscuits', qty: 65, unit: 'pieces', inv_id: 'item-58', stock_per_unit: 65, per100: 1.538 }
    ]
  }
];

export function sanitizeLoadedState() {
  try { syncAdaptivePars(7); } catch (_) {}
  // A. Deduplicate menuPlan by service_date (prefer explicit mp-dec-* / SERVED / non-generic entries)
  if (Array.isArray(state.menuPlan)) {
    const byDate = new Map();
    state.menuPlan.forEach(mp => {
      if (!mp || !mp.service_date) return;
      const existing = byDate.get(mp.service_date);
      if (!existing) {
        byDate.set(mp.service_date, mp);
        return;
      }
      const score = (m) =>
        (String(m.id || '').startsWith('mp-dec-') ? 10 : 0) +
        (m.status === 'SERVED' || m.status === 'CLOSED' ? 8 : 0) +
        (m.custom_title && m.custom_title !== 'Community Meal' ? 4 : 0) +
        (m.recipe_id ? 2 : 0);
      if (score(mp) >= score(existing)) byDate.set(mp.service_date, mp);
    });
    state.menuPlan = Array.from(byDate.values()).sort((a, b) => a.service_date.localeCompare(b.service_date));
  }

  // B. Hydrate missing unit_price on inventory items from VENDOR_CATALOG so valuations & waste costs calculate accurately
  if (Array.isArray(state.items) && typeof getCatalogMetaForItem === 'function') {
    state.items.forEach(it => {
      if (it.unit_price === null || it.unit_price === undefined || Number(it.unit_price) <= 0) {
        const meta = getCatalogMetaForItem(it);
        if (meta && Number(meta.casePrice) > 0) {
          const pack = Math.max(1, Number(meta.packQty) || 1);
          it.unit_price = Math.round((Number(meta.casePrice) / pack) * 100) / 100;
        }
      }
    });
  }


  // D. Ensure all 7 standardized December recipes exist & link December menu dates to their recipes
  if (Array.isArray(state.recipes)) {
    DECEMBER_STANDARD_RECIPES.forEach(defRec => {
      if (!state.recipes.some(r => r.id === defRec.id)) {
        state.recipes.push(normalizeRecipe(JSON.parse(JSON.stringify(defRec))));
      }
    });
  }
  if (Array.isArray(state.menuPlan)) {
    const decRecipeMap = {
      '2026-12-01': 'rec-spaghetti',
      '2026-12-02': 'rec-chili',
      '2026-12-04': 'rec-chicken-patty',
      '2026-12-07': 'rec-beef-goulash',
      '2026-12-08': 'rec-spaghetti',
      '2026-12-09': 'rec-hot-dogs',
      '2026-12-11': 'rec-baked-ham',
      '2026-12-14': 'rec-tuna-casserole',
      '2026-12-15': 'rec-pierogies-meatballs',
      '2026-12-16': 'rec-sloppy-joes',
      '2026-12-18': 'rec-mwrarwcy-0gf0'
    };
    state.menuPlan.forEach(mp => {
      if (mp && !mp.recipe_id && decRecipeMap[mp.service_date]) {
        mp.recipe_id = decRecipeMap[mp.service_date];
      }
    });
  }

  // C. Clean up scraped Food Network footer text & broken links on rec-mwrarwcy-0gf0 if present
  if (Array.isArray(state.recipes)) {
    const badScraped = state.recipes.find(r => r.id === 'rec-mwrarwcy-0gf0' && Number(r.base_servings) === 4);
    if (badScraped) {
      badScraped.base_servings = 75;
      badScraped.steps = [
        'Thaw turkeys in Walk-in cooler 48 hours prior; roast at 325°F until internal temperature reaches >=165°F.',
        'Prepare stuffing and pan gravy; simmer gravy to >=165°F.',
        'Slice turkey breast and hold on steam table >=135°F; serve with stuffing, gravy, green beans, and cranberry sauce.'
      ];
      badScraped.ingredients = [
        { name: 'Turkeys', qty: 38, unit: 'lbs', inv_id: 'item-49', stock_per_unit: 20, per100: 2.533 },
        { name: 'Chicken gravy', qty: 16, unit: 'cups', inv_id: 'item-36', stock_per_unit: 4, per100: 5.333 },
        { name: 'Green beans', qty: 18, unit: 'cups', inv_id: 'item-18', stock_per_unit: 12, per100: 2 },
        { name: 'Cranberry sauce', qty: 8, unit: 'cups', inv_id: 'item-39', stock_per_unit: 4, per100: 2.667 }
      ];
    }
  }
}


export function enforceDataAccuracy() {
  if (Array.isArray(state.items)) {
    state.items.forEach(it => {
      if (!it) return;
      const n = Number(it.on_hand);
      it.on_hand = Number.isFinite(n) ? Math.max(0, Math.round(n * 100) / 100) : 0;
      if (it.par !== null && it.par !== undefined && it.par !== '') {
        const p = Number(it.par);
        if (Number.isFinite(p)) it.par = Math.max(0, Math.round(p * 100) / 100);
      }
    });
  }
  if (Array.isArray(state.menuPlan)) {
    const bestByDate = new Map();
    state.menuPlan.forEach(mp => {
      if (!mp || !mp.service_date) return;
      const prev = bestByDate.get(mp.service_date);
      if (!prev) { bestByDate.set(mp.service_date, mp); return; }
      const score = (m) =>
        (m.status === 'SERVED' ? 20 : 0) +
        (String(m.id || '').startsWith('mp-dec-') ? 10 : 0) +
        (m.status === 'CLOSED' ? 6 : 0) +
        (m.recipe_id ? 4 : 0) +
        (m.custom_title && m.custom_title !== 'Community Meal' ? 2 : 0);
      if (score(mp) >= score(prev)) bestByDate.set(mp.service_date, mp);
    });
    state.menuPlan = Array.from(bestByDate.values()).sort((a, b) => a.service_date.localeCompare(b.service_date));
  }
}


// === DEDUPE_MENU_PLAN_HELPER ===
export function normalizeMenuDate(raw) {
  const s = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;
  const us = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (us) return `${us[3]}-${us[1].padStart(2, '0')}-${us[2].padStart(2, '0')}`;
  return s.slice(0, 10);
}

export function dedupeMenuPlanEntries(list) {
  if (!Array.isArray(list)) return [];
  const isPlaceholder = (m) =>
    /imported from schedule/i.test(String(m.note || '')) &&
    Number(m.served_portions) === 65 &&
    Number(m.planned_portions) === 65;
  const isGenericTitle = (t) => {
    const s = String(t || '').trim().toLowerCase();
    return !s || s === 'community meal' || s === 'daily hot lunch' || s === 'unscheduled';
  };
  const rankRow = (m) => {
    if (m.status === 'SERVED' && !isPlaceholder(m)) return 100;
    if (m.status === 'CLOSED') return 80;
    if (m.status === 'PLANNED' && (m.recipe_id || !isGenericTitle(m.custom_title))) return 60;
    if (m.status === 'SERVED') return 40;
    return 10;
  };

  const groups = new Map();
  list.forEach(item => {
    if (!item || !item.service_date) return;
    const ds = normalizeMenuDate(item.service_date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ds)) return;
    if (!groups.has(ds)) groups.set(ds, []);
    groups.get(ds).push({ ...item, service_date: ds });
  });

  const merged = [];
  groups.forEach((rows, ds) => {
    rows.sort((a, b) => rankRow(b) - rankRow(a));
    const best = { ...rows[0], service_date: ds };
    if (best.status !== 'CLOSED' && best.menu_type !== 'LEFTOVERS') {
      for (let i = 1; i < rows.length; i++) {
        const alt = rows[i];
        if (!best.recipe_id && alt.recipe_id) best.recipe_id = alt.recipe_id;
        if (isGenericTitle(best.custom_title) && !isGenericTitle(alt.custom_title)) {
          best.custom_title = alt.custom_title;
        }
        if ((!best.note || /imported from schedule/i.test(best.note)) && alt.note && !/imported from schedule/i.test(alt.note)) {
          best.note = alt.note;
        }
      }
    }
    if (/imported from schedule/i.test(String(best.note || '')) && !isPlaceholder(best)) {
      best.note = '';
    }
    merged.push(best);
  });

  merged.sort((a, b) => a.service_date.localeCompare(b.service_date));
  return merged;
}
