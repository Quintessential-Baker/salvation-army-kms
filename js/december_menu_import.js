// js/december_menu_import.js — Authoritative December 2026 Menu & Current Inventory Baseline

export const MASTER_PDF_SYNC_VERSION = 'pdf_nov_dec_sync_2026_12_v2';

// Exact 76 items from Current inventory.pdf
export const PDF_INVENTORY_76 = [
  // WALK-IN COOLER (11)
  { id: 'JB-1612', name: 'Parmesan cheese', zone: 'Walk-In Cooler', vendor: 'Jordan Banana', unit: 'bags', on_hand: 2, par: 2, cadence: 'Weekly' },
  { id: 'CLR-169', name: 'Feta cheese', zone: 'Walk-In Cooler', vendor: 'Jordan Banana', unit: 'tubs', on_hand: 1, par: 1, cadence: 'Weekly' },
  { id: 'CLR-170', name: 'Chopped garlic', zone: 'Walk-In Cooler', vendor: 'Jordan Banana', unit: 'jars', on_hand: 4, par: 4, cadence: 'Weekly' },
  { id: 'CLR-171', name: 'Vegetable stock', zone: 'Walk-In Cooler', vendor: 'Jordan Banana', unit: 'jars', on_hand: 5, par: 5, cadence: 'Weekly' },
  { id: 'MD-301', name: 'Yogurt', zone: 'Walk-In Cooler', vendor: 'Marberger Dairy', unit: 'pieces', on_hand: 4, par: 5, cadence: 'Weekly' },
  { id: 'MD-302', name: 'Cottage cheese', zone: 'Walk-In Cooler', vendor: 'Marberger Dairy', unit: 'pieces', on_hand: 2, par: 2, cadence: 'Weekly' },
  { id: 'MD-201', name: 'Lemonade', zone: 'Walk-In Cooler', vendor: 'Marberger Dairy', unit: 'crates', on_hand: 2, par: 2, cadence: 'Weekly' },
  { id: 'MD-303', name: 'Block butter', zone: 'Walk-In Cooler', vendor: 'Marberger Dairy', unit: 'pieces', on_hand: 2, par: 2, cadence: 'Weekly' },
  { id: 'JB-1610', name: 'Shredded cheese', zone: 'Walk-In Cooler', vendor: 'Jordan Banana', unit: 'bags', on_hand: 3, par: 4, cadence: 'Weekly' },
  { id: 'MD-202', name: 'Iced tea', zone: 'Walk-In Cooler', vendor: 'Marberger Dairy', unit: 'crates', on_hand: 1, par: 2, cadence: 'Weekly' },
  { id: 'MD-101', name: 'Milk', zone: 'Walk-In Cooler', vendor: 'Marberger Dairy', unit: 'crates', on_hand: 1, par: 2.5, cadence: 'Weekly' },

  // WALK-IN FREEZER (20)
  { id: 'JB-1042', name: 'Chicken soup', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 2, cadence: 'Monthly' },
  { id: 'FRZ-147', name: 'Omelets', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'FRZ-150', name: 'Turkeys', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 3, par: 3, cadence: 'Monthly' },
  { id: 'FRZ-152', name: 'Whole chickens', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1.5, par: 1.5, cadence: 'Monthly' },
  { id: 'FRZ-153', name: 'Cut-up chicken', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1415', name: 'Hot dogs', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 5, par: 5, cadence: 'Monthly' },
  { id: 'JB-1502', name: 'Sliced ham', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 0, par: 1, cadence: 'Monthly' },
  { id: 'JB-1115-FRZ', name: 'Green beans (frozen)', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'bags', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1430', name: 'Fish sticks', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 2, cadence: 'Monthly' },
  { id: 'JB-1420', name: 'Meatballs', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'JB-1445', name: 'Ravioli (cheese)', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 2, cadence: 'Monthly' },
  { id: 'JB-1410', name: 'Ground beef (hamburger)', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'packs', on_hand: 5, par: 5, cadence: 'Monthly' },
  { id: 'FRZ-158', name: 'Hamburger patties', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1305', name: 'Biscuits', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'FRZ-160', name: 'Breadsticks', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'FRZ-161', name: 'Chicken patties', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1.5, par: 2, cadence: 'Monthly' },
  { id: 'JB-1422', name: 'Chicken nuggets', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 0, par: 2, cadence: 'Monthly' },
  { id: 'FRZ-154', name: 'French fries', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'FRZ-155', name: 'Tater tots', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'FRZ-156', name: 'Pierogies', zone: 'Walk-In Freezer', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2, par: 2, cadence: 'Monthly' },

  // STOCKROOM (45)
  { id: 'JB-1130', name: 'Peaches (small)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 5.5, par: 5.5, cadence: 'Monthly' },
  { id: 'STK-136', name: 'Mayo', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'jugs', on_hand: 3, par: 3, cadence: 'Monthly' },
  { id: 'STK-137', name: 'Chicken gravy', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 13, par: 13, cadence: 'Monthly' },
  { id: 'STK-138', name: 'Beef gravy', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1.5, par: 1.5, cadence: 'Monthly' },
  { id: 'JB-1211', name: 'Butterscotch pudding', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 1, par: 2, cadence: 'Monthly' },
  { id: 'JB-1132', name: 'Pineapple', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1210', name: 'Vanilla pudding', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 6, par: 7, cadence: 'Monthly' },
  { id: 'STK-102', name: 'Crackers (individual)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1.5, par: 1.5, cadence: 'Monthly' },
  { id: 'STK-103', name: 'Tuna fish', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 6, par: 6, cadence: 'Monthly' },
  { id: 'STK-104', name: 'Tomato soup', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'STK-109', name: 'Italian dressing (individual)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'STK-110', name: 'Vegetable oil', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'bottles', on_hand: 23, par: 23, cadence: 'Monthly' },
  { id: 'JB-1133', name: 'Mixed fruit', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 4.5, par: 4.5, cadence: 'Monthly' },
  { id: 'STK-112', name: 'Apricots', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'STK-107', name: 'Mustard (large)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'bottles', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-108', name: 'Mustard packets', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'STK-142', name: 'Cheese sauce', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'JB-1131', name: 'Pears', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-139', name: 'Sausage gravy', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 3, par: 3, cadence: 'Monthly' },
  { id: 'STK-106', name: 'Ketchup (large)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'bottles', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'JB-1212', name: 'Chocolate pudding', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 5, par: 7, cadence: 'Monthly' },
  { id: 'STK-126', name: 'Penne pasta', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'bags', on_hand: 6, par: 6, cadence: 'Monthly' },
  { id: 'JB-1250', name: 'Spaghetti', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'boxes', on_hand: 6, par: 6, cadence: 'Monthly' },
  { id: 'STK-105', name: 'Manwich', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-121', name: 'Pork & beans (large)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 6, par: 6, cadence: 'Monthly' },
  { id: 'STK-122', name: 'Whole potatos', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-133', name: 'French dressing', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'jugs', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'STK-101', name: 'Scalloped potatos', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'boxes', on_hand: 11, par: 11, cadence: 'Monthly' },
  { id: 'STK-140', name: 'Cranberry sauce', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 5, par: 5, cadence: 'Monthly' },
  { id: 'STK-141', name: 'Beef stew', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'STK-131', name: 'Mashed potatos', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-132', name: 'BBQ sauce', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'jugs', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1104', name: 'Tomato sauce', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 5, par: 5, cadence: 'Monthly' },
  { id: 'JB-1107', name: 'Spaghetti sauce (small)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 15, par: 15, cadence: 'Monthly' },
  { id: 'JB-1106', name: 'Spaghetti sauce (large)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1252', name: 'Egg noodles', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 1, par: 1, cadence: 'Monthly' },
  { id: 'JB-1251', name: 'Macaroni', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2.5, par: 2.5, cadence: 'Monthly' },
  { id: 'JB-1088', name: 'Kidney beans (small)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 7, par: 7, cadence: 'Monthly' },
  { id: 'JB-1120', name: 'Mixed vegetables (small)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 4, par: 4, cadence: 'Monthly' },
  { id: 'JB-1112', name: 'Corn (small)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 2.5, par: 2.5, cadence: 'Monthly' },
  { id: 'JB-1115', name: 'Green beans (small)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cases', on_hand: 3, par: 3, cadence: 'Monthly' },
  { id: 'JB-1091', name: 'Black beans (large)', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'cans', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-128', name: 'Farfalle pasta', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'boxes', on_hand: 3, par: 3, cadence: 'Monthly' },
  { id: 'STK-134', name: 'Honey French dressing', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'jugs', on_hand: 2, par: 2, cadence: 'Monthly' },
  { id: 'STK-135', name: 'Ranch', zone: 'Stockroom', vendor: 'Jordan Banana', unit: 'jugs', on_hand: 5, par: 5, cadence: 'Monthly' }
];

// Standardized 40-portion recipes linked directly to exact Current inventory.pdf SKUs & container units
export const DECEMBER_RECIPES = [
  {
    id: 'rec-dec2-hotdogs',
    name: 'Hot Dogs, Fries & Pork & Beans',
    category: 'Entrée',
    base_servings: 40,
    cook_temp: '165°F',
    hold_temp: '135°F+',
    allergens: ['Wheat'],
    prep_notes: '40 portions (2 hot dogs per guest = 80 hot dogs). Bake fries in batches so they stay crisp.',
    ingredients: [
      { inv_id: 'JB-1415', item_id: 'JB-1415', name: 'Hot dogs', qty: 0.75, unit: 'cases', per100: 1.875, kitchenAmt: '0.75 cases (80 hot dogs)' },
      { inv_id: 'FRZ-154', item_id: 'FRZ-154', name: 'French fries', qty: 0.4, unit: 'cases', per100: 1.0, kitchenAmt: '0.4 cases (12 lbs)' },
      { inv_id: 'STK-121', item_id: 'STK-121', name: 'Pork & beans (large)', qty: 2, unit: 'cans', per100: 5.0, kitchenAmt: '2 #10 cans' },
      { inv_id: 'STK-106', item_id: 'STK-106', name: 'Ketchup (large)', qty: 0.25, unit: 'bottles', per100: 0.625, kitchenAmt: '0.25 bottles' },
      { id_fallback: 'STK-107', inv_id: 'STK-107', item_id: 'STK-107', name: 'Mustard (large)', qty: 0.25, unit: 'bottles', per100: 0.625, kitchenAmt: '0.25 bottles' }
    ],
    steps: [
      'Heat 80 hot dogs in simmering water or on sheet pans at 375°F until internal temperature reaches ≥ 165°F.',
      'Bake French fries in a single layer at 425°F for 18–22 minutes until golden crisp; season lightly with salt.',
      'Warm 2 #10 cans of Pork & Beans in hotel pans or kettle until ≥ 135°F+.',
      'Transfer to hot holding wells (≥ 135°F) and serve with ketchup and mustard.'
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
    prep_notes: '40 portions (2 tacos each). Serve with seasoned rice, black beans, shredded cheese, and salad bar toppings.',
    ingredients: [
      { inv_id: 'JB-1410', item_id: 'JB-1410', name: 'Ground beef (hamburger)', qty: 1, unit: 'packs', per100: 2.5, kitchenAmt: '1 pack (10 lbs)' },
      { inv_id: 'JB-1091', item_id: 'JB-1091', name: 'Black beans (large)', qty: 1, unit: 'cans', per100: 2.5, kitchenAmt: '1 #10 can' },
      { inv_id: 'JB-1610', item_id: 'JB-1610', name: 'Shredded cheese', qty: 0.5, unit: 'bags', per100: 1.25, kitchenAmt: '0.5 bag (2.5 lbs)' }
    ],
    steps: [
      'Brown ground beef until ≥ 155°F; drain grease and simmer with taco seasoning and water until thickened (≥ 165°F).',
      'Cook rice until tender; drain and rinse 1 #10 can black beans, season with cumin and garlic, and fold with rice (hold ≥ 135°F).',
      'Warm tortillas wrapped in foil for 5–8 minutes; hold shredded cheese cold (≤ 41°F).',
      'Serve taco-bar style from hot holding wells (≥ 135°F).'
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
    prep_notes: 'Serve safe FIFO leftovers first; backup uses freezer omelets, biscuits, and #10 sausage gravy.',
    ingredients: [
      { inv_id: 'FRZ-147', item_id: 'FRZ-147', name: 'Omelets', qty: 0.4, unit: 'cases', per100: 1.0, kitchenAmt: '0.4 cases (40 omelets)' },
      { inv_id: 'STK-139', item_id: 'STK-139', name: 'Sausage gravy', qty: 1, unit: 'cans', per100: 2.5, kitchenAmt: '1 #10 can' },
      { inv_id: 'JB-1305', item_id: 'JB-1305', name: 'Biscuits', qty: 0.35, unit: 'cases', per100: 0.875, kitchenAmt: '0.35 cases (40 biscuits)' },
      { inv_id: 'JB-1610', item_id: 'JB-1610', name: 'Shredded cheese', qty: 0.25, unit: 'bags', per100: 0.625, kitchenAmt: '0.25 bag' }
    ],
    steps: [
      'Check walk-in Day-Dot leftovers (≤ 7 days old); reheat any leftovers to ≥ 165°F within 2 hours.',
      'For backup service: bake 40 omelets at 350°F until internal temp hits ≥ 165°F; top with shredded cheese.',
      'Heat 1 #10 can sausage gravy stirring often until ≥ 165°F and bake 40 biscuits until golden.',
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
      { inv_id: 'JB-1410', item_id: 'JB-1410', name: 'Ground beef (hamburger)', qty: 1, unit: 'packs', per100: 2.5, kitchenAmt: '1 pack (10 lbs)' },
      { inv_id: 'STK-138', item_id: 'STK-138', name: 'Beef gravy', qty: 0.25, unit: 'cases', per100: 0.625, kitchenAmt: '0.25 cases (3 cans)' },
      { inv_id: 'STK-131', item_id: 'STK-131', name: 'Mashed potatos', qty: 0.35, unit: 'cases', per100: 0.875, kitchenAmt: '0.35 cases (2 pouches)' },
      { inv_id: 'JB-1115', item_id: 'JB-1115', name: 'Green beans (small)', qty: 0.25, unit: 'cases', per100: 0.625, kitchenAmt: '0.25 cases (6 cans)' }
    ],
    steps: [
      'Brown 10 lbs ground beef in a heavy pot or tilt skillet until ≥ 155°F; drain excess fat.',
      'Stir in beef gravy and black pepper; simmer until ≥ 165°F.',
      'Prepare mashed potatoes per package directions and steam/heat green beans to ≥ 135°F+.',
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
    prep_notes: '40 portions. Layer cooked ravioli with meat sauce in greased hotel pans so pasta stays tender.',
    ingredients: [
      { inv_id: 'JB-1445', item_id: 'JB-1445', name: 'Ravioli (cheese)', qty: 0.5, unit: 'cases', per100: 1.25, kitchenAmt: '0.5 cases (12 lbs)' },
      { inv_id: 'JB-1410', item_id: 'JB-1410', name: 'Ground beef (hamburger)', qty: 0.6, unit: 'packs', per100: 1.5, kitchenAmt: '0.6 packs (6 lbs)' },
      { inv_id: 'JB-1106', item_id: 'JB-1106', name: 'Spaghetti sauce (large)', qty: 0.35, unit: 'cases', per100: 0.875, kitchenAmt: '0.35 cases (2 #10 cans)' },
      { inv_id: 'JB-1612', item_id: 'JB-1612', name: 'Parmesan cheese', qty: 0.5, unit: 'bags', per100: 1.25, kitchenAmt: '0.5 bag' },
      { inv_id: 'FRZ-160', item_id: 'FRZ-160', name: 'Breadsticks', qty: 0.3, unit: 'cases', per100: 0.75, kitchenAmt: '0.3 cases (40 breadsticks)' }
    ],
    steps: [
      'Brown 6 lbs ground beef until ≥ 155°F; drain grease and simmer with spaghetti sauce, garlic, and Italian herbs until ≥ 165°F.',
      'Boil frozen cheese ravioli gently in salted water until tender and floating; drain carefully.',
      'Layer meat sauce and ravioli in hotel pans, sprinkle with parmesan cheese, and hold ≥ 135°F.',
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
    prep_notes: '40 portions using stockroom tuna cans, egg noodles, and cheese sauce.',
    ingredients: [
      { inv_id: 'STK-103', item_id: 'STK-103', name: 'Tuna fish', qty: 3, unit: 'cans', per100: 7.5, kitchenAmt: '3 cans' },
      { inv_id: 'JB-1252', item_id: 'JB-1252', name: 'Egg noodles', qty: 0.5, unit: 'cases', per100: 1.25, kitchenAmt: '0.5 cases (5 lbs)' },
      { inv_id: 'STK-142', item_id: 'STK-142', name: 'Cheese sauce', qty: 1, unit: 'cans', per100: 2.5, kitchenAmt: '1 #10 can' },
      { inv_id: 'JB-1120', item_id: 'JB-1120', name: 'Mixed vegetables (small)', qty: 0.25, unit: 'cases', per100: 0.625, kitchenAmt: '0.25 cases (peas/veg)' }
    ],
    steps: [
      'Boil egg noodles until just al dente; drain well.',
      'Drain 3 cans tuna and peas; fold gently with noodles, warmed cheese sauce, milk, salt, and pepper.',
      'Spread into greased 2-inch hotel pans and bake at 350°F for 25–30 minutes until bubbly and internal temp hits ≥ 165°F.',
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
    prep_notes: 'Serve safe FIFO leftovers first; backup uses stockroom Manwich cans, macaroni, and cheese sauce.',
    ingredients: [
      { inv_id: 'JB-1410', item_id: 'JB-1410', name: 'Ground beef (hamburger)', qty: 1, unit: 'packs', per100: 2.5, kitchenAmt: '1 pack (10 lbs)' },
      { inv_id: 'STK-105', item_id: 'STK-105', name: 'Manwich', qty: 2, unit: 'cans', per100: 5.0, kitchenAmt: '2 #10 cans' },
      { inv_id: 'JB-1251', item_id: 'JB-1251', name: 'Macaroni', qty: 0.3, unit: 'cases', per100: 0.75, kitchenAmt: '0.3 cases (6 lbs)' },
      { inv_id: 'STK-142', item_id: 'STK-142', name: 'Cheese sauce', qty: 1, unit: 'cans', per100: 2.5, kitchenAmt: '1 #10 can' }
    ],
    steps: [
      'Check walk-in Day-Dot leftovers (≤ 7 days old); reheat any leftovers to ≥ 165°F.',
      'For backup service: brown 10 lbs ground beef until ≥ 155°F, drain grease, add 2 cans Manwich sauce, and simmer to ≥ 165°F.',
      'Boil macaroni al dente, drain, and fold into warmed cheese sauce with a splash of milk (verify ≥ 165°F).',
      'Hold sloppy joe filling and mac & cheese at ≥ 135°F.'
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
    prep_notes: '40 portions (3–4 meatballs per hoagie roll). Hold rolls wrapped so they stay soft.',
    ingredients: [
      { inv_id: 'JB-1420', item_id: 'JB-1420', name: 'Meatballs', qty: 0.5, unit: 'cases', per100: 1.25, kitchenAmt: '0.5 cases (140 meatballs)' },
      { inv_id: 'JB-1106', item_id: 'JB-1106', name: 'Spaghetti sauce (large)', qty: 0.35, unit: 'cases', per100: 0.875, kitchenAmt: '0.35 cases (2 #10 cans)' },
      { inv_id: 'JB-1610', item_id: 'JB-1610', name: 'Shredded cheese', qty: 0.5, unit: 'bags', per100: 1.25, kitchenAmt: '0.5 bag' },
      { inv_id: 'FRZ-154', item_id: 'FRZ-154', name: 'French fries', qty: 0.4, unit: 'cases', per100: 1.0, kitchenAmt: '0.4 cases (12 lbs)' }
    ],
    steps: [
      'Simmer spaghetti sauce with garlic and Italian seasoning; add meatballs and heat until internal temp reaches ≥ 165°F.',
      'Bake French fries at 425°F for 18–22 minutes in batches until crisp.',
      'Load 3–4 sauced meatballs into each hoagie roll, top with shredded cheese, and serve hot (≥ 135°F) with fries.'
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
      { inv_id: 'FRZ-161', item_id: 'FRZ-161', name: 'Chicken patties', qty: 0.45, unit: 'cases', per100: 1.125, kitchenAmt: '0.45 cases (40 patties)' },
      { inv_id: 'STK-131', item_id: 'STK-131', name: 'Mashed potatos', qty: 0.35, unit: 'cases', per100: 0.875, kitchenAmt: '0.35 cases' },
      { inv_id: 'JB-1112', item_id: 'JB-1112', name: 'Corn (small)', qty: 0.25, unit: 'cases', per100: 0.625, kitchenAmt: '0.25 cases (6 cans)' },
      { inv_id: 'STK-137', item_id: 'STK-137', name: 'Chicken gravy', qty: 2, unit: 'cans', per100: 5.0, kitchenAmt: '2 cans' }
    ],
    steps: [
      'Arrange 40 breaded chicken patties on parchment-lined sheet pans and bake at 375°F–400°F until crisp and internal temp reaches ≥ 165°F.',
      'Prepare mashed potatoes per directions; heat 2 cans chicken gravy to ≥ 165°F.',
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
      { inv_id: 'JB-1502', item_id: 'JB-1502', name: 'Sliced ham', qty: 0.5, unit: 'cases', per100: 1.25, kitchenAmt: '0.5 cases (18 lbs)' },
      { inv_id: 'STK-101', item_id: 'STK-101', name: 'Scalloped potatos', qty: 3, unit: 'boxes', per100: 7.5, kitchenAmt: '3 boxes' },
      { inv_id: 'JB-1115', item_id: 'JB-1115', name: 'Green beans (small)', qty: 0.35, unit: 'cases', per100: 0.875, kitchenAmt: '0.35 cases (8 cans)' },
      { inv_id: 'JB-1112', item_id: 'JB-1112', name: 'Corn (small)', qty: 0.25, unit: 'cases', per100: 0.625, kitchenAmt: '0.25 cases (6 cans)' },
      { inv_id: 'STK-140', item_id: 'STK-140', name: 'Cranberry sauce', qty: 1, unit: 'cans', per100: 2.5, kitchenAmt: '1 #10 can' },
      { inv_id: 'JB-1212', item_id: 'JB-1212', name: 'Chocolate pudding', qty: 2, unit: 'cans', per100: 5.0, kitchenAmt: '2 #10 cans' }
    ],
    steps: [
      'Arrange sliced ham in hotel pans with glaze/broth, cover tightly with foil, and bake at 325°F until internal temp hits ≥ 165°F.',
      'Prepare 3 boxes scalloped potatoes in greased hotel pans and bake until tender and bubbly (≥ 165°F).',
      'Prepare green bean casserole and stuffing; bake both to ≥ 165°F.',
      'Heat corn (≥ 135°F), warm dinner rolls, and portion chilled cranberry sauce and holiday dessert (≤ 41°F).'
    ]
  }
];


export const NOVEMBER_MENU_ENTRIES = [
  { id: 'mp-nov-2026-10-30', service_date: '2026-10-30', recipe_id: '', custom_title: 'Spaghetti', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: 'October 30th carryover' },
  { id: 'mp-nov-2026-11-02', service_date: '2026-11-02', recipe_id: '', custom_title: 'Hamburgers, French Fries & Chips', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: 'Hot Dogs (2), Mac Salad & Chips on Nov 1 entry' },
  { id: 'mp-nov-2026-11-03', service_date: '2026-11-03', recipe_id: '', custom_title: 'Soup Kitchen Closed — Election Day', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: 'Election Day closure' },
  { id: 'mp-nov-2026-11-04', service_date: '2026-11-04', recipe_id: '', custom_title: 'Chicken Nuggets, Mac & Cheese & Green Beans', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-06', service_date: '2026-11-06', recipe_id: '', custom_title: 'Chicken Noodle Soup and Ham & Cheese Sandwich', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-09', service_date: '2026-11-09', recipe_id: '', custom_title: 'Ravioli & Bread Sticks (2)', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-10', service_date: '2026-11-10', recipe_id: '', custom_title: 'Sausage Gravy over Biscuits and Cheese Omelet', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-11', service_date: '2026-11-11', recipe_id: '', custom_title: 'Office and Soup Kitchen Closed', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
  { id: 'mp-nov-2026-11-13', service_date: '2026-11-13', recipe_id: '', custom_title: 'Fish Sticks, Tater Tots & Cole Slaw', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-16', service_date: '2026-11-16', recipe_id: '', custom_title: 'Chicken Sandwich & Chips', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-17', service_date: '2026-11-17', recipe_id: '', custom_title: 'Goulash & Bread Sticks (2)', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-18', service_date: '2026-11-18', recipe_id: '', custom_title: 'Hot Dogs (2) & Baked Beans', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-20', service_date: '2026-11-20', recipe_id: '', custom_title: 'Leftovers or Potato Salad', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: 'Or Beef Stew over noodles' },
  { id: 'mp-nov-2026-11-23', service_date: '2026-11-23', recipe_id: '', custom_title: 'Tuna Salad Sandwich & Chips', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-24', service_date: '2026-11-24', recipe_id: '', custom_title: 'Thanksgiving Dinner', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Holiday Meal', note: '' },
  { id: 'mp-nov-2026-11-25', service_date: '2026-11-25', recipe_id: '', custom_title: 'Leftovers', menu_type: 'LEFTOVERS', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' },
  { id: 'mp-nov-2026-11-26', service_date: '2026-11-26', recipe_id: '', custom_title: 'Office Closed', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
  { id: 'mp-nov-2026-11-27', service_date: '2026-11-27', recipe_id: '', custom_title: 'Office Closed', menu_type: 'CLOSED', planned_portions: 0, served_portions: 0, status: 'CLOSED', circumstance: 'Closed / Federal Holiday', note: '' },
  { id: 'mp-nov-2026-11-30', service_date: '2026-11-30', recipe_id: '', custom_title: 'Mac Salad', menu_type: 'RECIPE', planned_portions: 40, status: 'SERVED', circumstance: 'Normal Day', note: '' }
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
  { id: 'mp-dec-18', service_date: '2026-12-18', recipe_id: 'rec-dec2-christmas-ham', menu_type: 'RECIPE', custom_title: 'Christmas Dinner', sides: 'Ham, scalloped potatoes, green bean casserole, stuffing, corn, cranberry sauce, rolls & dessert', planned_portions: 40, circumstance: 'Holiday Meal' },
  { id: 'mp-dec-21', service_date: '2026-12-21', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Christmas Holiday Break', sides: 'Last service day was Dec 18', planned_portions: 0, circumstance: 'Closed / Federal Holiday' },
  { id: 'mp-dec-22', service_date: '2026-12-22', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Christmas Holiday Break', sides: '', planned_portions: 0, circumstance: 'Closed / Federal Holiday' },
  { id: 'mp-dec-23', service_date: '2026-12-23', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Christmas Holiday Break', sides: '', planned_portions: 0, circumstance: 'Closed / Federal Holiday' },
  { id: 'mp-dec-25', service_date: '2026-12-25', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Christmas Day', sides: '', planned_portions: 0, circumstance: 'Closed / Federal Holiday' },
  { id: 'mp-dec-28', service_date: '2026-12-28', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Holiday Break', sides: '', planned_portions: 0, circumstance: 'Closed / Federal Holiday' },
  { id: 'mp-dec-29', service_date: '2026-12-29', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Holiday Break', sides: '', planned_portions: 0, circumstance: 'Closed / Federal Holiday' },
  { id: 'mp-dec-30', service_date: '2026-12-30', recipe_id: '', menu_type: 'CLOSED', custom_title: 'Closed — Holiday Break', sides: '', planned_portions: 0, circumstance: 'Closed / Federal Holiday' }
];

export async function runMasterPdfResetAndSync(state, sbClient, force = false) {
  if (!state) return false;
  if (!force && typeof localStorage !== 'undefined' && localStorage.getItem(MASTER_PDF_SYNC_VERSION) === '1') {
    return false;
  }

  // 1. Reset Living Stock strictly to the 76 items in Current inventory.pdf
  const validIds = new Set(PDF_INVENTORY_76.map(i => i.id));
  const oldObsoleteIds = (state.items || []).map(i => i.id).filter(id => id && !validIds.has(id));
  state.items = PDF_INVENTORY_76.map(item => ({
    id: item.id,
    sku: item.id,
    name: item.name,
    zone: item.zone,
    location: item.zone,
    vendor: item.vendor,
    unit: item.unit,
    on_hand: Number(item.on_hand),
    par: Number(item.par),
    cadence: item.cadence,
    discontinued: false
  }));

  // 2. Replace December recipes cleanly (no duplicates, exact SKU links)
  state.recipes = (state.recipes || []).filter(r => !String(r.id || '').startsWith('rec-dec'));
  DECEMBER_RECIPES.forEach(r => {
    state.recipes.push({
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
      ingredients: r.ingredients
    });
  });

  // 3. Replace December 2026 menu rows cleanly (remove duplicates on Dec 1-31)
  const staleDecMenuIds = (state.menuPlan || [])
    .filter(m => String(m.service_date || '').startsWith('2026-12-'))
    .map(m => m.id)
    .filter(id => !DECEMBER_MENU_ENTRIES.some(e => e.id === id));

  const allTargetEntries = [...NOVEMBER_MENU_ENTRIES, ...DECEMBER_MENU_ENTRIES];
  const targetDates = new Set(allTargetEntries.map(e => e.service_date));
  const staleMenuIds = (state.menuPlan || [])
    .filter(m => targetDates.has(m.service_date))
    .map(m => m.id)
    .filter(id => !allTargetEntries.some(e => e.id === id));
  state.menuPlan = (state.menuPlan || []).filter(m => !targetDates.has(m.service_date));
  allTargetEntries.forEach(entry => {
    const isClosed = entry.menu_type === 'CLOSED';
    state.menuPlan.push({
      id: entry.id,
      service_date: entry.service_date,
      recipe_id: entry.recipe_id || '',
      custom_title: entry.custom_title,
      menu_type: entry.menu_type,
      planned_portions: entry.planned_portions,
      served_portions: entry.served_portions ?? (isClosed ? 0 : null),
      status: entry.status || (isClosed ? 'CLOSED' : 'PLANNED'),
      circumstance: entry.circumstance,
      note: entry.note ?? entry.sides ?? '',
      logged_by: 'William Clark'
    });
  });
  if (sbClient && staleMenuIds.length) {
    try { await sbClient.from('kms_menu_plan').delete().in('id', staleMenuIds); } catch (_) {}
  }
  if (false) {
  DECEMBER_MENU_ENTRIES.forEach(entry => {
    const isClosed = entry.menu_type === 'CLOSED';
    state.menuPlan.push({
      id: entry.id,
      service_date: entry.service_date,
      recipe_id: entry.recipe_id,
      custom_title: entry.custom_title,
      menu_type: entry.menu_type,
      planned_portions: entry.planned_portions,
      served_portions: isClosed ? 0 : null,
      status: isClosed ? 'CLOSED' : 'PLANNED',
      circumstance: entry.circumstance,
      note: entry.sides,
      logged_by: 'William Clark'
    });
  });

  }
  state.recipeScale = 40;
  state.menuPlan.sort((a, b) => String(a.service_date || '').localeCompare(String(b.service_date || '')));

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(MASTER_PDF_SYNC_VERSION, '1');
  }

  // 4. Clean up obsolete rows in Supabase if connected
  if (sbClient) {
    try {
      if (oldObsoleteIds.length) await sbClient.from('kms_inventory_items').delete().in('id', oldObsoleteIds);
      if (staleDecMenuIds.length) await sbClient.from('kms_menu_plan').delete().in('id', staleDecMenuIds);
    } catch (e) {
      console.warn('Supabase cleanup warning:', e);
    }
  }
  return true;
}

export function mergeDecemberMenuAndRecipes(state, sbClient) {
  return false; // Superseded by one-time runMasterPdfResetAndSync
}
