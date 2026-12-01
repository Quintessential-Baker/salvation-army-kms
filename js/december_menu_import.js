// js/december_menu_import.js — December 2026 Menu Plan & Standardized 40-Portion Recipe Bank

export const DECEMBER_IMPORT_VERSION = 'dec2026_40p_v1';

export const DECEMBER_RECIPES = [
  {
    id: 'rec-dec-beef-stew',
    name: 'Hearty Beef Stew',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: 'Scaled for 40 portions (8 oz ladle). Serve alongside warm biscuits, mixed vegetables, and chilled peaches.',
    ingredients: [
      { name: 'Beef Stew', qty: 4, unit: '#10 can' },
      { name: 'Mixed Veg', qty: 5, unit: '15 oz can' },
      { name: 'Peaches', qty: 6, unit: '15 oz can' },
      { name: 'Biscuits', qty: 40, unit: 'each' },
      { name: 'Pepper', qty: 0.1, unit: 'bottle' }
    ],
    steps: [
      'Open 4 #10 cans of beef stew into hotel pans or a stockpot.',
      'Season lightly with black pepper and herbs; simmer stirring occasionally until internal temp reaches 165°F for 15 seconds.',
      'Bake 40 biscuits until golden brown; heat mixed vegetables to 135°F+ and drain chilled peaches (hold ≤ 41°F).',
      'Transfer stew to hot holding wells at ≥ 135°F and portion with an 8 oz ladle.'
    ]
  },
  {
    id: 'rec-dec-burritos',
    name: 'Cheesy Beef & Bean Burritos',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '155°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: '40 portions using all 60 flour tortillas (5 packs of 12 — ~1.5 burritos per guest). Serve with Pork & Beans and Chocolate Pudding.',
    ingredients: [
      { name: 'Ground Beef', qty: 8, unit: 'lbs' },
      { name: 'Flour Tortillas', qty: 5, unit: '12 pk' },
      { name: 'Black Beans', qty: 1, unit: '#10 can' },
      { name: 'Cheddar Cheese', qty: 1, unit: '#10 can' },
      { name: 'Pork & Beans', qty: 2, unit: '#10 can' },
      { name: 'Chocolate Pudding', qty: 2, unit: '#10 can' }
    ],
    steps: [
      'Brown 8 lbs ground beef until internal temperature reaches 155°F; drain excess grease and season with cumin, garlic, and mild chili.',
      'Drain and rinse 1 #10 can black beans; fold into beef with half of the warm #10 cheddar cheese sauce.',
      'Warm all 60 flour tortillas wrapped in foil for 5–8 minutes so they roll without tearing.',
      'Fill and roll burritos seam-side down in greased hotel pans, top with remaining cheese sauce, and bake at 350°F for 15–20 minutes until 165°F.',
      'Heat Pork & Beans to ≥ 135°F and portion chilled Chocolate Pudding (≤ 41°F).'
    ]
  },
  {
    id: 'rec-dec-fish-sticks',
    name: 'Crispy Fish Sticks',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '145°F',
    hold_temp: '135°F+',
    allergens: ['Fish', 'Wheat'],
    prep_notes: '40 portions (4 fish sticks per guest). Bake in staggered batches during service so breading stays crisp.',
    ingredients: [
      { name: 'Fish Sticks', qty: 160, unit: 'each' },
      { name: 'French Fries', qty: 12, unit: 'lbs' },
      { name: 'Cut Green Beans', qty: 6, unit: '15 oz can' },
      { name: 'Mixed Fruit', qty: 6, unit: '15 oz can' }
    ],
    steps: [
      'Preheat convection ovens to 400°F and line sheet pans with parchment.',
      'Arrange 160 fish sticks and 12 lbs French fries in single layers without crowding.',
      'Bake fish sticks 14–18 minutes until golden crisp and internal temp reaches ≥ 145°F; bake fries 18–22 minutes and season lightly with salt.',
      'Steam frozen and canned green beans in batches (≥ 135°F) and hold drained mixed fruit cold (≤ 41°F).'
    ]
  },
  {
    id: 'rec-dec-breakfast-lunch',
    name: 'Breakfast for Lunch: Omelets & Sausage Gravy',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Eggs', 'Milk', 'Wheat'],
    prep_notes: '40 portions. Bake sheet-pan omelets (or heat 40 frozen omelets) to ≥ 165°F and hold at 135°F+.',
    ingredients: [
      { name: 'Eggs', qty: 80, unit: 'each' },
      { name: 'Shredded Cheddar', qty: 0.5, unit: '2.5 lb bag' },
      { name: 'Sausage Gravy', qty: 1, unit: '#10 can' },
      { name: 'Biscuits', qty: 40, unit: 'each' },
      { name: 'Tater Tots', qty: 12, unit: 'lbs' },
      { name: 'Peaches', qty: 4, unit: '15 oz can' },
      { name: 'Pineapple', qty: 1, unit: '#10 can' }
    ],
    steps: [
      'Whisk eggs with milk, salt, and pepper; pour into greased 2-inch hotel pans, top with shredded cheddar, and bake at 350°F for 20–25 minutes until set (≥ 165°F). Slice into 40 squares (or bake 40 frozen omelets to 165°F).',
      'Heat 1 #10 can sausage gravy, stirring frequently to prevent scorching, until ≥ 165°F.',
      'Bake 12 lbs tater tots at 425°F until crisp and bake 40 biscuits until golden.',
      'Serve omelets alongside split biscuits ladled with sausage gravy, crispy tater tots, and chilled peaches & pineapple.'
    ]
  },
  {
    id: 'rec-dec-spaghetti',
    name: 'Spaghetti & Meatballs (Parmesan & Garlic)',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk', 'Eggs'],
    prep_notes: '40 portions (3 meatballs per guest). Cook pasta in 2 batches so it stays firm.',
    ingredients: [
      { name: 'Spaghetti', qty: 6, unit: 'lbs' },
      { name: 'Meatballs', qty: 120, unit: 'each' },
      { name: 'Tomato Sauce', qty: 2, unit: '#10 can' },
      { name: 'Grated Parmesan', qty: 0.5, unit: '2.5 lb bag' },
      { name: 'Breadsticks', qty: 0.5, unit: 'box' },
      { name: 'Mixed Veg', qty: 6, unit: '15 oz can' },
      { name: 'Vanilla Pudding', qty: 1, unit: '#10 can' },
      { name: 'Butterscotch Pudding', qty: 1, unit: '#10 can' }
    ],
    steps: [
      'Simmer 2 #10 cans tomato sauce with garlic, Italian herbs, salt, and pepper until ≥ 165°F.',
      'Bake or simmer 120 meatballs until internal temp reaches ≥ 165°F, then fold into marinara.',
      'Boil 6 lbs spaghetti al dente in salted water; drain and toss lightly with vegetable oil.',
      'Bake garlic breadsticks, heat mixed vegetables to ≥ 135°F, garnish pasta with grated parmesan, and serve chilled butterscotch & vanilla pudding.'
    ]
  },
  {
    id: 'rec-dec-baked-chicken',
    name: 'Baked Cut-Up Chicken with Chicken Gravy',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: '40 portions. Probe thickest part of thighs/breasts to verify ≥ 165°F before moving to hot wells.',
    ingredients: [
      { name: 'Cut-Up Chicken', qty: 20, unit: 'lbs' },
      { name: 'Chicken Gravy', qty: 2, unit: '50 oz can' },
      { name: 'Mashed Potatoes', qty: 2, unit: '51.84 oz' },
      { name: 'Corn (15 oz)', qty: 6, unit: '15 oz can' },
      { name: 'Mixed Fruit', qty: 6, unit: '15 oz can' }
    ],
    steps: [
      'Season 20 lbs cut-up chicken pieces with salt, pepper, garlic powder, and paprika; arrange skin-side up on greased sheet pans.',
      'Roast at 375°F for 40–50 minutes until skin is golden and internal temp hits ≥ 165°F.',
      'Heat 2 (50 oz) cans chicken gravy to ≥ 165°F and prepare 2 pouches mashed potatoes per package directions.',
      'Heat corn to ≥ 135°F, hold mixed fruit ≤ 41°F, and serve chicken with gravy over mashed potatoes.'
    ]
  },
  {
    id: 'rec-dec-ravioli',
    name: 'Cheese Ravioli with Marinara & Parmesan',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk', 'Eggs'],
    prep_notes: '40 portions. Layer cooked ravioli with marinara in greased hotel pans so pasta does not stick.',
    ingredients: [
      { name: 'Cheese Ravioli', qty: 12, unit: 'lbs' },
      { name: 'Tomato Sauce', qty: 2, unit: '#10 can' },
      { name: 'Grated Parmesan', qty: 0.5, unit: '2.5 lb bag' },
      { name: 'Breadsticks', qty: 0.5, unit: 'box' },
      { name: 'Cut Green Beans', qty: 6, unit: '15 oz can' },
      { name: 'Apricots', qty: 6, unit: '15 oz can' }
    ],
    steps: [
      'Simmer 2 #10 cans tomato sauce with garlic, Italian seasoning, and a pinch of sugar until ≥ 165°F.',
      'Boil 12 lbs frozen cheese ravioli gently in salted water until tender and floating; drain carefully.',
      'Layer marinara and ravioli in hotel pans, top with grated parmesan, and hold hot at ≥ 135°F.',
      'Bake breadsticks, heat green beans (≥ 135°F), and serve chilled apricots (≤ 41°F).'
    ]
  },
  {
    id: 'rec-dec-salisbury-steak',
    name: 'Salisbury Steak (Patties & Beef Gravy)',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '155°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Eggs', 'Milk'],
    prep_notes: '40 portions. Braising patties in beef gravy keeps them tender and moist on the line.',
    ingredients: [
      { name: 'Hamburger Patties', qty: 40, unit: 'each' },
      { name: 'Beef Gravy', qty: 2, unit: '50 oz can' },
      { name: 'Egg Noodles', qty: 1, unit: '5 lb' },
      { name: 'Whole Potatoes', qty: 2, unit: '#10 can' },
      { name: 'Pears', qty: 1, unit: '#10 can' },
      { name: 'Peaches', qty: 4, unit: '15 oz can' }
    ],
    steps: [
      'Sear or bake 40 hamburger patties at 375°F until browned and internal temp reaches ≥ 155°F.',
      'Arrange patties in deep hotel pans, cover with 2 (50 oz) cans beef gravy, cover with foil, and braise at 350°F for 20 minutes until ≥ 165°F.',
      'Boil 1 (5 lb) bag egg noodles until tender, drain, and toss with butter and chives; roast or butter-glaze drained #10 whole potatoes.',
      'Hold hot components ≥ 135°F and serve with chilled pears & peaches (≤ 41°F).'
    ]
  },
  {
    id: 'rec-dec-hotdog-mac',
    name: 'Hot Dog Mac & Cheese',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: '40 portions — no buns needed. Slice hot dogs into coins and fold directly into cheesy macaroni.',
    ingredients: [
      { name: 'Hot Dogs', qty: 6, unit: 'lbs' },
      { name: 'Macaroni', qty: 6, unit: '1 lb' },
      { name: 'Cheddar Cheese', qty: 1, unit: '#10 can' },
      { name: 'Pork & Beans', qty: 2, unit: '#10 can' },
      { name: 'Mixed Fruit', qty: 6, unit: '15 oz can' }
    ],
    steps: [
      'Slice 6 lbs hot dogs into 1/2-inch coins and roast on sheet pans at 400°F for 8–10 minutes until lightly browned (≥ 165°F).',
      'Boil 6 lbs elbow macaroni al dente in salted water; drain well.',
      'Warm 1 #10 can cheddar cheese sauce with a splash of milk and black pepper until smooth; fold in macaroni and sliced hot dogs.',
      'Transfer to hotel pans (verify ≥ 165°F), heat Pork & Beans (≥ 135°F), and serve with chilled mixed fruit.'
    ]
  },
  {
    id: 'rec-dec-pierogies-soup',
    name: 'Buttered Garlic Pierogies & Chicken Soup',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk', 'Eggs'],
    prep_notes: '40 portions (3–4 pierogies + 8 oz bowl of hot chicken soup + individual cracker packs).',
    ingredients: [
      { name: 'Pierogies', qty: 140, unit: 'each' },
      { name: 'Chicken Soup', qty: 4, unit: '50 oz can' },
      { name: 'Saltines', qty: 0.5, unit: '500 pk case' },
      { name: 'Corn (15 oz)', qty: 6, unit: '15 oz can' },
      { name: 'Vanilla Pudding', qty: 2, unit: '#10 can' }
    ],
    steps: [
      'Boil 140 pierogies gently until they float (3–4 min), drain, then toss in hotel pans with melted butter, garlic, and chives; hold ≥ 165°F.',
      'Heat 4 (50 oz) cans chicken soup per label instructions in a stockpot until simmering at ≥ 165°F.',
      'Heat corn (≥ 135°F), portion chilled vanilla pudding (≤ 41°F), and set out individual cracker packs on the line.'
    ]
  },
  {
    id: 'rec-dec-holiday-roast-chicken',
    name: 'Holiday Meal: Roast Whole Chickens with Chicken Gravy',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: 'Holiday service scaled for ~40 portions. Thaw 8 whole chickens in walk-in (≤ 41°F) 2–3 days ahead.',
    ingredients: [
      { name: 'Whole Chickens', qty: 8, unit: 'each' },
      { name: 'Chicken Gravy', qty: 2, unit: '50 oz can' },
      { name: 'Scalloped Potatoes', qty: 2, unit: '36 oz' },
      { name: 'Biscuits', qty: 40, unit: 'each' },
      { name: 'Cut Green Beans', qty: 6, unit: '15 oz can' },
      { name: 'Cranberry Sauce', qty: 1, unit: '#10 can' },
      { name: 'Chocolate Pudding', qty: 2, unit: '#10 can' }
    ],
    steps: [
      'Rub 8 thawed whole chickens with vegetable oil, salt, pepper, garlic, and poultry herbs; roast at 375°F until breast & thigh reach ≥ 165°F (rest 15 min, then carve into 6–8 pieces each).',
      'Prepare 2 boxes scalloped potatoes in hotel pans and bake until tender and bubbly (≥ 165°F).',
      'Heat 2 (50 oz) cans chicken gravy to ≥ 165°F, bake 40 biscuits until golden, and heat green beans to ≥ 135°F.',
      'Portion chilled #10 cranberry sauce and chocolate pudding (≤ 41°F) for holiday plating.'
    ]
  }
];

export const DECEMBER_MENU_ENTRIES = [
  { id: 'mp-dec-01', service_date: '2026-12-01', recipe_id: 'rec-dec-beef-stew', custom_title: 'Hearty Beef Stew', sides: 'Biscuits · Mixed Vegetables · Peaches', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-02', service_date: '2026-12-02', recipe_id: 'rec-dec-burritos', custom_title: 'Cheesy Beef & Bean Burritos (all 60 tortillas)', sides: 'Pork & Beans · Chocolate Pudding', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-04', service_date: '2026-12-04', recipe_id: 'rec-dec-fish-sticks', custom_title: 'Crispy Fish Sticks', sides: 'French Fries · Green Beans (frozen + canned) · Mixed Fruit', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-07', service_date: '2026-12-07', recipe_id: 'rec-dec-breakfast-lunch', custom_title: 'Breakfast for Lunch: Omelets & Sausage Gravy', sides: 'Biscuits & Tater Tots · Peaches & Pineapple', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-08', service_date: '2026-12-08', recipe_id: 'rec-dec-spaghetti', custom_title: 'Spaghetti & Meatballs (parmesan & garlic)', sides: 'Breadsticks · Mixed Vegetables · Butterscotch & Vanilla Pudding', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-09', service_date: '2026-12-09', recipe_id: 'rec-dec-baked-chicken', custom_title: 'Baked Cut-Up Chicken with Chicken Gravy', sides: 'Mashed Potatoes · Corn · Mixed Fruit', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-11', service_date: '2026-12-11', recipe_id: 'rec-dec-ravioli', custom_title: 'Cheese Ravioli with Marinara & Parmesan', sides: 'Breadsticks · Green Beans · Apricots', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-14', service_date: '2026-12-14', recipe_id: 'rec-dec-salisbury-steak', custom_title: 'Salisbury Steak (hamburger patties + beef gravy)', sides: 'Buttered Egg Noodles · Whole Potatoes (roasted/buttered) · Pears & Peaches', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-15', service_date: '2026-12-15', recipe_id: 'rec-dec-hotdog-mac', custom_title: 'Hot Dog Mac & Cheese (sliced hot dogs, macaroni, cheese sauce — no buns needed)', sides: 'Pork & Beans · Mixed Fruit', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-16', service_date: '2026-12-16', recipe_id: 'rec-dec-pierogies-soup', custom_title: 'Buttered Garlic Pierogies & Chicken Soup', sides: 'Individual Crackers · Corn · Vanilla Pudding', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-18', service_date: '2026-12-18', recipe_id: 'rec-dec-holiday-roast-chicken', custom_title: 'Holiday Meal: Roast Whole Chickens with Chicken Gravy', sides: 'Scalloped Potatoes & Biscuits · Green Beans & Cranberry Sauce · Chocolate Pudding', planned_portions: 40, circumstance: 'Holiday Meal' }
];

export function mergeDecemberMenuAndRecipes(state, sbClient) {
  if (!state) return false;
  state.recipes = Array.isArray(state.recipes) ? state.recipes : [];
  state.menuPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];

  // Check actual data instead of a one-time flag (handles Supabase refreshFromCloud race)
  const dec1 = state.menuPlan.find(m => m.service_date === '2026-12-01');
  const dec18 = state.menuPlan.find(m => m.service_date === '2026-12-18');
  const rec1 = state.recipes.find(r => r.id === 'rec-dec-beef-stew');
  const decDates = new Set(DECEMBER_MENU_ENTRIES.map(e => e.service_date));
  const hasDupes = DECEMBER_MENU_ENTRIES.some(e => state.menuPlan.filter(m => m.service_date === e.service_date).length > 1);
  if (
    !hasDupes &&
    dec1 && dec1.recipe_id === 'rec-dec-beef-stew' && Number(dec1.planned_portions) === 40 &&
    dec18 && dec18.recipe_id === 'rec-dec-holiday-roast-chicken' && Number(dec18.planned_portions) === 40 &&
    rec1 && Number(rec1.base_servings) === 40
  ) {
    return false;
  }

  const items = Array.isArray(state.items) ? state.items.filter(i => !i.discontinued) : [];
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const findItemId = (ingName) => {
    const k = norm(ingName);
    const exact = items.find(i => norm(i.name) === k);
    if (exact) return exact.id;
    const partial = items.find(i => norm(i.name).includes(k) || k.includes(norm(i.name)));
    return partial ? partial.id : '';
  };

  DECEMBER_RECIPES.forEach(r => {
    const linkedIngredients = r.ingredients.map(g => {
      const matchedId = findItemId(g.name);
      return {
        inv_id: matchedId,
        item_id: matchedId,
        name: g.name,
        qty: g.qty,
        unit: g.unit,
        kitchenAmt: `${g.qty} ${g.unit}`
      };
    });
    const recObj = {
      id: r.id,
      name: r.name,
      category: r.category,
      base_servings: r.base_servings,
      cook_temp: r.cook_temp,
      hold_temp: r.hold_temp,
      allergens: r.allergens,
      prep_notes: r.prep_notes,
      notes: r.prep_notes,
      instructions: r.steps.join('\n'),
      steps: r.steps,
      ingredients: linkedIngredients
    };
    const idx = state.recipes.findIndex(ex => ex.id === r.id);
    if (idx >= 0) state.recipes[idx] = recObj;
    else state.recipes.push(recObj);
  });

  const dupeIdsToDelete = [];
  DECEMBER_MENU_ENTRIES.forEach(entry => {
    const matches = state.menuPlan.filter(m => m.service_date === entry.service_date);
    if (matches.length) {
      // Keep first existing row ID so Supabase upsert overwrites it cleanly
      const primary = matches[0];
      primary.recipe_id = entry.recipe_id;
      primary.custom_title = entry.custom_title;
      primary.menu_type = 'RECIPE';
      primary.planned_portions = entry.planned_portions;
      primary.circumstance = entry.circumstance;
      primary.note = entry.sides;
      if (primary.status !== 'SERVED') primary.status = 'PLANNED';
      // Mark any extra duplicate rows for the same date for removal
      for (let i = 1; i < matches.length; i++) {
        dupeIdsToDelete.push(matches[i].id);
      }
    } else {
      state.menuPlan.push({
        id: entry.id,
        service_date: entry.service_date,
        recipe_id: entry.recipe_id,
        custom_title: entry.custom_title,
        menu_type: 'RECIPE',
        planned_portions: entry.planned_portions,
        served_portions: null,
        status: 'PLANNED',
        circumstance: entry.circumstance,
        note: entry.sides,
        logged_by: ''
      });
    }
  });

  if (dupeIdsToDelete.length) {
    const delSet = new Set(dupeIdsToDelete);
    state.menuPlan = state.menuPlan.filter(m => !delSet.has(m.id));
    if (sbClient) {
      try { sbClient.from('kms_menu_plan').delete().in('id', dupeIdsToDelete); } catch (_) {}
    }
  }

  state.recipeScale = 40;
  state.menuPlan.sort((a, b) => String(a.service_date || '').localeCompare(String(b.service_date || '')));
  return true;
}
