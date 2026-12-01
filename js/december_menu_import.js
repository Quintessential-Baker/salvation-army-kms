// js/december_menu_import.js — Official December 2026 Menu Plan & 40-Portion Standardized Recipes

export const DECEMBER_IMPORT_VERSION = 'dec2026_pdf_40p_v2';

export const DECEMBER_RECIPES = [
  {
    id: 'rec-dec2-hotdogs',
    name: 'Hot Dogs, Fries & Pork & Beans',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat'],
    prep_notes: '40 portions (2 hot dogs or 1 jumbo per guest). Bake fries in staggered batches so they stay crisp.',
    ingredients: [
      { name: 'Hot Dogs', qty: 6, unit: 'lbs' },
      { name: 'French Fries', qty: 12, unit: 'lbs' },
      { name: 'Pork & Beans', qty: 2, unit: '#10 can' },
      { name: 'Ketchup', qty: 0.25, unit: 'bottle' },
      { name: 'Yellow Mustard', qty: 0.25, unit: 'bottle' }
    ],
    steps: [
      'Heat hot dogs in simmering water or on sheet pans at 375°F until internal temperature reaches ≥ 165°F.',
      'Bake French fries in a single layer at 425°F for 18–22 minutes until golden crisp; season lightly with salt.',
      'Warm 2 #10 cans of Pork & Beans in hotel pans or kettle until ≥ 135°F+.',
      'Transfer to hot holding wells (≥ 135°F) and serve with ketchup and yellow mustard.'
    ]
  },
  {
    id: 'rec-dec2-tacos',
    name: 'Tacos & Rice with Black Beans',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '155°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: '40 portions (2 tacos each). Serve with seasoned rice, black beans, shredded cheddar, and salad bar toppings.',
    ingredients: [
      { name: 'Ground Beef', qty: 10, unit: 'lbs' },
      { name: 'Flour Tortillas', qty: 5, unit: '12 pk' },
      { name: 'Rice', qty: 3, unit: '2 lb bag' },
      { name: 'Black Beans', qty: 2, unit: '#10 can' },
      { name: 'Shredded Cheddar', qty: 1, unit: '2.5 lb bag' }
    ],
    steps: [
      'Brown 10 lbs ground beef until ≥ 155°F; drain grease and simmer with taco seasoning and water until thickened (≥ 165°F).',
      'Cook 6 lbs rice until tender; drain and rinse 2 #10 cans black beans, season with cumin and garlic, and fold with rice (hold ≥ 135°F).',
      'Warm flour tortillas wrapped in foil for 5–8 minutes; hold shredded cheddar cold (≤ 41°F).',
      'Assemble or serve taco-bar style from hot holding wells (≥ 135°F).'
    ]
  },
  {
    id: 'rec-dec2-sausage-gravy-omelet',
    name: 'Leftovers or Sausage Gravy over Biscuits & Omelet',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Eggs', 'Milk', 'Wheat'],
    prep_notes: 'Use safe FIFO leftovers first; if cooking fresh, bake sheet-pan omelets and serve split biscuits with hot sausage gravy.',
    ingredients: [
      { name: 'Eggs', qty: 80, unit: 'each' },
      { name: 'Shredded Cheddar', qty: 0.5, unit: '2.5 lb bag' },
      { name: 'Sausage Gravy', qty: 1, unit: '#10 can' },
      { name: 'Biscuits', qty: 40, unit: 'each' }
    ],
    steps: [
      'Check walk-in Day-Dot leftovers (≤ 7 days old); reheat any leftovers to ≥ 165°F within 2 hours.',
      'For backup service: whisk eggs with milk, salt, and pepper, pour into greased 2-inch hotel pans, top with cheddar, and bake at 350°F until ≥ 165°F; portion into 40 squares.',
      'Heat #10 sausage gravy stirring often until ≥ 165°F and bake 40 biscuits until golden.',
      'Hold all hot items at ≥ 135°F and ladle sausage gravy over split biscuits alongside omelets.'
    ]
  },
  {
    id: 'rec-dec2-hamburger-gravy',
    name: 'Hamburger Gravy over Mashed Potatoes & Green Beans',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: '40 portions — tender, senior-friendly comfort meal. Verify hamburger gravy reaches ≥ 165°F.',
    ingredients: [
      { name: 'Ground Beef', qty: 10, unit: 'lbs' },
      { name: 'Beef Gravy', qty: 3, unit: '50 oz can' },
      { name: 'Mashed Potatoes', qty: 2, unit: '51.84 oz' },
      { name: 'Cut Green Beans', qty: 6, unit: '15 oz can' },
      { name: 'Pepper', qty: 0.1, unit: 'bottle' }
    ],
    steps: [
      'Brown 10 lbs ground beef in a heavy pot or tilt skillet until ≥ 155°F; drain excess fat.',
      'Stir in 3 (50 oz) cans beef gravy, black pepper, and optional sautéed onions; simmer until ≥ 165°F.',
      'Prepare 2 bulk pouches mashed potatoes per package directions and steam/heat green beans to ≥ 135°F+.',
      'Ladle hamburger gravy generously over mashed potatoes on the line and serve with hot green beans.'
    ]
  },
  {
    id: 'rec-dec2-ravioli-meat-sauce',
    name: 'Ravioli w/ Meat Sauce & Breadsticks',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk', 'Eggs'],
    prep_notes: '40 portions. Layer cooked ravioli with meat sauce in greased hotel pans so pasta stays tender and separate.',
    ingredients: [
      { name: 'Cheese Ravioli', qty: 12, unit: 'lbs' },
      { name: 'Ground Beef', qty: 6, unit: 'lbs' },
      { name: 'Tomato Sauce', qty: 2, unit: '#10 can' },
      { name: 'Grated Parmesan', qty: 0.5, unit: '2.5 lb bag' },
      { name: 'Breadsticks', qty: 0.5, unit: 'box' }
    ],
    steps: [
      'Brown 6 lbs ground beef until ≥ 155°F; drain grease and simmer with 2 #10 cans tomato sauce, garlic, and Italian herbs until ≥ 165°F.',
      'Boil 12 lbs frozen ravioli gently in salted water until tender and floating; drain carefully.',
      'Layer meat sauce and ravioli in hotel pans, sprinkle with grated parmesan, and hold ≥ 135°F.',
      'Bake garlic breadsticks until golden brown and serve alongside ravioli.'
    ]
  },
  {
    id: 'rec-dec2-tuna-casserole',
    name: 'Tuna Casserole with Peas',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Fish', 'Wheat', 'Milk', 'Eggs'],
    prep_notes: '40 portions using stockroom 48 oz tuna, 5 lb egg noodles, and #10 peas.',
    ingredients: [
      { name: 'Tuna', qty: 3, unit: '48 oz can' },
      { name: 'Egg Noodles', qty: 1, unit: '5 lb' },
      { name: 'Peas', qty: 1, unit: '#10 can' },
      { name: 'Cheddar Cheese', qty: 1, unit: '#10 can' },
      { name: 'Seasoned Bread Crumbs', qty: 0.5, unit: '46 oz' }
    ],
    steps: [
      'Boil 5 lbs egg noodles until just al dente; drain well.',
      'Drain 3 (48 oz) cans tuna and 1 #10 can peas; fold gently with noodles, warmed cheddar/cream sauce, milk, salt, and pepper.',
      'Spread into greased 2-inch hotel pans, top with seasoned bread crumbs, and bake at 350°F for 25–30 minutes until bubbly and internal temp hits ≥ 165°F.',
      'Hold at ≥ 135°F on the serving line.'
    ]
  },
  {
    id: 'rec-dec2-sloppy-joes-mac',
    name: 'Leftovers or Sloppy Joes & Mac & Cheese',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: 'Serve safe FIFO leftovers first; backup uses stockroom Manwich #10 cans, macaroni, and cheddar sauce.',
    ingredients: [
      { name: 'Ground Beef', qty: 10, unit: 'lbs' },
      { name: 'Manwich', qty: 2, unit: '#10 can' },
      { name: 'Macaroni', qty: 6, unit: '1 lb' },
      { name: 'Cheddar Cheese', qty: 1, unit: '#10 can' }
    ],
    steps: [
      'Check walk-in Day-Dot leftovers (≤ 7 days old); reheat any leftovers to ≥ 165°F.',
      'For backup service: brown 10 lbs ground beef until ≥ 155°F, drain grease, add 2 #10 cans Manwich sauce, and simmer to ≥ 165°F.',
      'Boil 6 lbs macaroni al dente, drain, and fold into warmed #10 cheddar cheese sauce with a splash of milk (verify ≥ 165°F).',
      'Hold sloppy joe filling and mac & cheese at ≥ 135°F; serve on buns or plated with mac & cheese.'
    ]
  },
  {
    id: 'rec-dec2-meatball-hoagies',
    name: 'Meatball Hoagies & Fries',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk', 'Eggs'],
    prep_notes: '40 portions (3–4 meatballs per hoagie roll). Hold hoagie rolls wrapped so they stay soft.',
    ingredients: [
      { name: 'Meatballs', qty: 140, unit: 'each' },
      { name: 'Tomato Sauce', qty: 2, unit: '#10 can' },
      { name: 'Sub Rolls', qty: 40, unit: 'each' },
      { name: 'Shredded Cheddar', qty: 0.5, unit: '2.5 lb bag' },
      { name: 'French Fries', qty: 12, unit: 'lbs' }
    ],
    steps: [
      'Simmer 2 #10 cans tomato sauce with garlic and Italian seasoning; add meatballs and heat until internal temp reaches ≥ 165°F.',
      'Bake 12 lbs French fries at 425°F for 18–22 minutes in batches until crisp.',
      'Split 40 hoagie rolls, load 3–4 sauced meatballs into each roll, top with melted cheese/parmesan, and serve hot (≥ 135°F) with fries.'
    ]
  },
  {
    id: 'rec-dec2-chicken-patties',
    name: 'Chicken Patties, Mashed Potatoes, Corn & Gravy',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk'],
    prep_notes: '40 portions. Probe chicken patties to ≥ 165°F before transferring to hot holding wells.',
    ingredients: [
      { name: 'Chicken Patty', qty: 40, unit: 'each' },
      { name: 'Mashed Potatoes', qty: 2, unit: '51.84 oz' },
      { name: 'Corn (15 oz)', qty: 6, unit: '15 oz can' },
      { name: 'Chicken Gravy', qty: 2, unit: '50 oz can' }
    ],
    steps: [
      'Arrange 40 breaded chicken patties on parchment-lined sheet pans and bake at 375°F–400°F until crisp and internal temp reaches ≥ 165°F.',
      'Prepare 2 bulk pouches mashed potatoes per directions; heat 2 (50 oz) cans chicken gravy to ≥ 165°F.',
      'Heat corn to ≥ 135°F+ and serve hot patties with mashed potatoes, chicken gravy, and sweet corn.'
    ]
  },
  {
    id: 'rec-dec2-christmas-ham',
    name: 'Christmas Dinner: Ham & Holiday Fixings',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat', 'Milk', 'Soy'],
    prep_notes: 'Highlights for December: Ham, scalloped potatoes, green bean casserole, stuffing, corn, cranberry sauce, rolls & dessert.',
    ingredients: [
      { name: 'Ham', qty: 18, unit: 'lbs' },
      { name: 'Scalloped Potatoes', qty: 3, unit: '36 oz' },
      { name: 'Cut Green Beans', qty: 8, unit: '15 oz can' },
      { name: 'Stuffing Mix', qty: 2, unit: '49.8 oz' },
      { name: 'Corn (15 oz)', qty: 6, unit: '15 oz can' },
      { name: 'Cranberry Sauce', qty: 1, unit: '#10 can' },
      { name: 'Rolls', qty: 40, unit: 'each' },
      { name: 'Chocolate Pudding', qty: 2, unit: '#10 can' }
    ],
    steps: [
      'Slice or score ham in hotel pans with glaze/broth, cover tightly with foil, and bake at 325°F until internal temp hits ≥ 145°F (≥ 165°F for pre-cooked reheated ham).',
      'Prepare 3 boxes scalloped potatoes in greased hotel pans and bake until tender and bubbly (≥ 165°F).',
      'Prepare green bean casserole (green beans, cream soup/sauce, crispy topping) and 2 bags stuffing mix; bake both to ≥ 165°F.',
      'Heat corn (≥ 135°F), warm dinner rolls, and portion chilled #10 cranberry sauce and holiday dessert (≤ 41°F).'
    ]
  }
];

export const DECEMBER_MENU_ENTRIES = [
  { id: 'mp-dec-01', service_date: '2026-12-01', recipe_id: 'rec-dec2-hotdogs', menu_type: 'RECIPE', custom_title: 'Hot Dogs, Fries & Pork & Beans', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-02', service_date: '2026-12-02', recipe_id: 'rec-dec2-tacos', menu_type: 'RECIPE', custom_title: 'Tacos & Rice with Black Beans', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-04', service_date: '2026-12-04', recipe_id: 'rec-dec2-sausage-gravy-omelet', menu_type: 'RECIPE', custom_title: 'Leftovers or Sausage Gravy over Biscuits & Omelet', sides: 'Leftovers or Sausage Gravy over Biscuits & Omelet', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-07', service_date: '2026-12-07', recipe_id: 'rec-dec2-hamburger-gravy', menu_type: 'RECIPE', custom_title: 'Hamburger Gravy over Mashed Potatoes & Green Beans', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-08', service_date: '2026-12-08', recipe_id: 'rec-dec2-ravioli-meat-sauce', menu_type: 'RECIPE', custom_title: 'Ravioli w/ Meat Sauce & Breadsticks', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-09', service_date: '2026-12-09', recipe_id: 'rec-dec2-tuna-casserole', menu_type: 'RECIPE', custom_title: 'Tuna Casserole with Peas', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-11', service_date: '2026-12-11', recipe_id: 'rec-dec2-sloppy-joes-mac', menu_type: 'RECIPE', custom_title: 'Leftovers or Sloppy Joes & Mac & Cheese', sides: 'Leftovers or Sloppy Joes & Mac & Cheese', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-14', service_date: '2026-12-14', recipe_id: 'rec-dec2-meatball-hoagies', menu_type: 'RECIPE', custom_title: 'Meatball Hoagies & Fries', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-15', service_date: '2026-12-15', recipe_id: 'rec-dec2-chicken-patties', menu_type: 'RECIPE', custom_title: 'Chicken Patties, Mashed Potatoes, Corn & Gravy', sides: 'Daily Salad Bar · Milk / Iced Tea', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-16', service_date: '2026-12-16', recipe_id: '', menu_type: 'LEFTOVERS', custom_title: 'Leftovers', sides: 'Kitchen Leftovers · Daily Salad Bar', planned_portions: 40, circumstance: 'Normal Day' },
  { id: 'mp-dec-18', service_date: '2026-12-18', recipe_id: 'rec-dec2-christmas-ham', menu_type: 'RECIPE', custom_title: 'Christmas Dinner', sides: 'Ham, scalloped potatoes, green bean casserole, stuffing, corn, cranberry sauce, rolls & dessert', planned_portions: 40, circumstance: 'Holiday Meal' }
];

export function mergeDecemberMenuAndRecipes(state, sbClient) {
  if (!state) return false;
  state.recipes = Array.isArray(state.recipes) ? state.recipes : [];
  state.menuPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];

  // Check if all 11 dates & recipes already match this official PDF schedule
  const hasDupes = DECEMBER_MENU_ENTRIES.some(e => state.menuPlan.filter(m => m.service_date === e.service_date).length > 1);
  const allDatesMatch = DECEMBER_MENU_ENTRIES.every(e => {
    const mp = state.menuPlan.find(m => m.service_date === e.service_date);
    return mp && mp.recipe_id === e.recipe_id && mp.custom_title === e.custom_title;
  });
  const allRecipesExist = DECEMBER_RECIPES.every(r => state.recipes.some(ex => ex.id === r.id));

  if (!hasDupes && allDatesMatch && allRecipesExist) {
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
      prep_min: 20,
      cook_min: 35,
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
      const primary = matches[0];
      primary.recipe_id = entry.recipe_id;
      primary.custom_title = entry.custom_title;
      primary.menu_type = entry.menu_type;
      primary.planned_portions = entry.planned_portions;
      primary.circumstance = entry.circumstance;
      primary.note = entry.sides;
      if (primary.status !== 'SERVED') primary.status = 'PLANNED';
      for (let i = 1; i < matches.length; i++) {
        dupeIdsToDelete.push(matches[i].id);
      }
    } else {
      state.menuPlan.push({
        id: entry.id,
        service_date: entry.service_date,
        recipe_id: entry.recipe_id,
        custom_title: entry.custom_title,
        menu_type: entry.menu_type,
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
  state._decImportVersion = DECEMBER_IMPORT_VERSION;
  state.menuPlan.sort((a, b) => String(a.service_date || '').localeCompare(String(b.service_date || '')));
  return true;
}
