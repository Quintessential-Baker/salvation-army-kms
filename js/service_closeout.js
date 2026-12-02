// js/service_closeout.js — Simple 3-Step Service Closeout with Storage & Day-Dot Tagging Log
import {
  localDateStr, addDays, dLabel, esc, fmtNum, formatKitchenAmt, openModal, closeModal, uid
} from './utils.js';
import {
  state, saveState, getActiveUser, logActivity, forecastWeekday, dedupeMenuPlanEntries
} from './state.js';

const STORAGE_TAB_ID = "storage";

function makeId(prefix) {
  if (typeof uid === 'function') return uid(prefix);
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
}

function normStr(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function getInitials(name) {
  const parts = String(name || 'Staff').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function findStockItemForIngredient(g) {
  const items = (state.items || []).filter(i => i && !i.discontinued);
  const directId = g.inv_id || g.item_id;
  if (directId) {
    const byId = items.find(i => i.id === directId);
    if (byId) return byId;
  }
  const k = normStr(g.name);
  if (!k) return null;
  return items.find(i => normStr(i.name) === k) ||
    items.find(i => normStr(i.name).includes(k) || k.includes(normStr(i.name))) ||
    null;
}

function defaultPerPatronForName(name) {
  if (/hot\s*dog/i.test(String(name || ''))) return 2;
  if (/taco/i.test(String(name || ''))) return 2;
  if (/meatball/i.test(String(name || ''))) return 3;
  if (/fish\s*stick/i.test(String(name || ''))) return 4;
  return 1;
}

function getStorageGuidance(name) {
  const s = String(name || '');
  if (/ketchup|mustard|mayo|dressing|salt|pepper|oil|spray|seasoning/i.test(s)) {
    return { action: 'NONE', zone: 'Walk-In Cooler', container: 'Original Bottle', badge: 'Skip · Condiment', badgeCls: 'bg-slate-100 text-slate-600' };
  }
  if (/french\s*fries|fries|tater\s*tot|chips/i.test(s)) {
    return { action: 'WASTE', zone: 'Walk-In Cooler', container: 'Discard', badge: 'Toss · Poor Reheat', badgeCls: 'bg-amber-100 text-amber-900' };
  }
  if (/bun|bread|roll|tortilla|biscuit/i.test(s)) {
    return { action: 'LEFTOVER', zone: 'Kitchen Dry Goods', container: 'Sealed Bag', badge: 'Save · Sealed Dry', badgeCls: 'bg-sky-100 text-sky-900' };
  }
  return { action: 'LEFTOVER', zone: 'Walk-In Cooler', container: 'Half Pan (Wrapped)', badge: 'Save · Cooler (7d)', badgeCls: 'bg-emerald-100 text-emerald-900' };
}

function calcUseByForZone(prepDate, zone) {
  const z = String(zone || '');
  if (/freezer/i.test(z)) return { date: addDays(prepDate, 30), rule: '30-Day Freezer' };
  if (/dry/i.test(z)) return { date: addDays(prepDate, 4), rule: '5-Day Sealed Dry' };
  return { date: addDays(prepDate, 6), rule: '7-Day ServSafe Rule' };
}

function calcStockPullForCooked(g, rec, cookedPortions) {
  const base = Math.max(1, Number(rec && rec.base_servings) || 40);
  const scale = cookedPortions / base;
  if (Number(g.per100) > 0) {
    return Math.round(((Number(g.per100) * cookedPortions) / 100) * 100) / 100;
  }
  return Math.round(((Number(g.qty) || 0) * scale) * 100) / 100;
}

export function getCloseoutMeta(mp) {
  if (!mp) return null;
  if (mp.prep_checked_items && mp.prep_checked_items._closeout) {
    return mp.prep_checked_items._closeout;
  }
  return null;
}

export function showServiceCloseoutModal(ds, onDone) {
  state.menuPlan = dedupeMenuPlanEntries(Array.isArray(state.menuPlan) ? state.menuPlan : []);
  let mp = state.menuPlan.find(m => m.service_date === ds);
  if (!mp) {
    const pred = typeof forecastWeekday === 'function' ? forecastWeekday(ds) : 40;
    mp = {
      id: makeId('mp'),
      service_date: ds,
      recipe_id: '',
      custom_title: '',
      menu_type: 'RECIPE',
      planned_portions: Math.max(10, Math.ceil(((Number(pred) || 40) * 1.05) / 5) * 5),
      served_portions: null,
      status: 'PLANNED',
      circumstance: 'Normal Day',
      note: 'Daily Salad Bar · Milk / Iced Tea',
      logged_by: '',
      prep_checked_items: {}
    };
    state.menuPlan.push(mp);
  }

  const rec = mp.recipe_id ? (state.recipes || []).find(r => r.id === mp.recipe_id) : null;
  const isLeftoversDay = Boolean(mp.menu_type === 'LEFTOVERS' || (!rec && /leftover/i.test(String(mp.custom_title || ''))));
  const mealTitle = rec ? rec.name : (mp.custom_title || (isLeftoversDay ? 'Leftovers Service' : 'Daily Hot Lunch'));
  const prevMeta = getCloseoutMeta(mp);
  const alreadyDeducted = Boolean(mp.prep_deducted || (prevMeta && prevMeta.deducted));
  const staffName = (typeof getActiveUser === 'function' && getActiveUser()?.name) || 'Staff';
  const staffInitials = getInitials(staffName);

  const initCooked = (prevMeta && Number(prevMeta.cooked_portions) > 0)
    ? Number(prevMeta.cooked_portions)
    : (Number(mp.planned_portions) > 0 ? Number(mp.planned_portions) : 40);
  const initServed = mp.served_portions != null
    ? Number(mp.served_portions)
    : (prevMeta && prevMeta.served_portions != null ? Number(prevMeta.served_portions) : initCooked);
  const initLeftover = Math.max(0, initCooked - initServed);
  const tagDateCode = String(ds || localDateStr()).slice(5, 10).replace('-', '');

  const existingDayTags = (state.storageTags || []).filter(t => t.prep_date === ds).length;

  const stockRows = (!isLeftoversDay && rec && Array.isArray(rec.ingredients))
    ? rec.ingredients.map((g, idx) => {
        const inv = findStockItemForIngredient(g);
        const pullQty = calcStockPullForCooked(g, rec, initCooked);
        const base = Math.max(1, Number(rec.base_servings) || 40);
        const kitchenAmt = formatKitchenAmt((Number(g.qty) || 0) * (initCooked / base), g.unit || '');
        return { idx, g, inv, pullQty, kitchenAmt };
      })
    : [];

  const linkedStockCount = stockRows.filter(r => r.inv).length;

  const componentSeeds = [];
  if (!isLeftoversDay && rec && Array.isArray(rec.ingredients) && rec.ingredients.length) {
    rec.ingredients.forEach((g) => {
      if (/ketchup|mustard|mayo|salt|pepper|oil|garlic|seasoning/i.test(String(g.name || ''))) return;
      const guide = getStorageGuidance(g.name);
      componentSeeds.push({
        name: g.name,
        perPatron: defaultPerPatronForName(g.name),
        unitLabel: /hot\s*dog|taco|meatball|biscuit|roll|patty|egg|bun/i.test(String(g.name || '')) ? 'each' : 'portions',
        action: guide.action,
        zone: guide.zone,
        container: guide.container,
        badge: guide.badge,
        badgeCls: guide.badgeCls
      });
    });
  }
  if (!componentSeeds.length) {
    componentSeeds.push({
      name: mealTitle,
      perPatron: 1,
      unitLabel: 'portions',
      action: isLeftoversDay ? 'NONE' : 'LEFTOVER',
      zone: 'Walk-In Cooler',
      container: 'Half Pan (Wrapped)',
      badge: isLeftoversDay ? 'Leftovers Day' : 'Save · Cooler (7d)',
      badgeCls: isLeftoversDay ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
    });
  }

  const ZONES = ['Walk-In Cooler', 'Kitchen Cooler', 'Walk-In Freezer', 'Kitchen Freezer', 'Kitchen Dry Goods'];

  const buildLeftoverRowHtml = (c, idx, cooked, served) => {
    const ckU = Math.round(cooked * c.perPatron * 100) / 100;
    const svU = Math.round(served * c.perPatron * 100) / 100;
    const lfU = Math.max(0, Math.round((ckU - svU) * 100) / 100);
    const expInfo = calcUseByForZone(ds, c.zone);
    return `
      <tr data-co-left-row="${idx}" class="align-top">
        <td class="py-2 px-2">
          <input type="text" data-co-left-name value="${esc(c.name)}" placeholder="Item name" class="kms-input w-full text-xs font-bold py-1" />
          <div class="mt-1"><span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${c.badgeCls || 'bg-emerald-100 text-emerald-900'}">${esc(c.badge || 'Save · Cooler (7d)')}</span></div>
        </td>
        <td class="py-2 px-1.5 text-center">
          <input type="number" step="0.5" min="0.5" max="20" data-co-left-mult value="${c.perPatron}" class="kms-input w-12 text-center font-bold py-1 text-xs" />
          <div class="text-[10px] text-slate-500 mt-0.5 whitespace-nowrap" data-co-left-math>${ckU}/${svU}</div>
        </td>
        <td class="py-2 px-1.5 text-center">
          <div class="inline-flex items-center gap-1">
            <input type="number" step="0.5" min="0" data-co-left-qty value="${lfU}" class="kms-input w-14 text-center font-black text-emerald-800 py-1 text-xs" />
            <input type="text" data-co-left-unit value="${esc(c.unitLabel)}" class="kms-input w-14 text-[11px] py-1" />
          </div>
        </td>
        <td class="py-2 px-1.5">
          <select data-co-left-action class="kms-input w-full text-xs py-1 font-semibold">
            <option value="LEFTOVER" ${c.action === 'LEFTOVER' ? 'selected' : ''}>Save &amp; Tag</option>
            <option value="WASTE" ${c.action === 'WASTE' ? 'selected' : ''}>Toss / Waste</option>
            <option value="NONE" ${c.action === 'NONE' ? 'selected' : ''}>None Left</option>
          </select>
        </td>
        <td class="py-2 px-2">
          <select data-co-left-zone class="kms-input w-full text-[11px] font-bold py-1">
            ${ZONES.map(z => `<option value="${esc(z)}" ${c.zone === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}
          </select>
          <input type="text" data-co-left-container value="${esc(c.container || '')}" placeholder="Pan / shelf (e.g. Half Pan · Mid Shelf)" class="kms-input w-full text-[10px] py-0.5 mt-1 text-slate-700" />
          <div class="text-[10px] font-bold text-[#1b365d] mt-0.5" data-co-left-exp>Expires: ${esc(dLabel(expInfo.date))}</div>
        </td>
      </tr>`;
  };

  openModal(`After-Lunch Closeout — ${dLabel(ds)}`, `
    <form id="form-service-closeout" data-closeout-date="${esc(ds)}" class="space-y-4 text-xs">
      <!-- Clear Meal Banner -->
      <div class="p-3 rounded-xl bg-[#1b365d] text-white flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">One-Step After-Lunch Closeout</div>
          <div class="text-sm font-black">${esc(mealTitle)}</div>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="btn-co-open-storage-log" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold border border-white/25">Open Storage &amp; Expiration Log &rarr;</button>
        </div>
      </div>

      <!-- STEP 1: Cooked & Served -->
      <div class="space-y-2">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Step 1: Enter What You Cooked &amp; Served</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl border border-[var(--line)] bg-slate-50">
          <div>
            <label for="co-cooked" class="block text-[11px] font-extrabold text-[#1b365d] mb-1">Portions Cooked</label>
            <input id="co-cooked" name="cooked_portions" type="number" min="1" max="500" step="1" value="${initCooked}" required class="kms-input w-full text-base font-black text-center py-2 border-[#1b365d]" />
            <div class="text-[10px] text-slate-500 mt-0.5">Updates Living Stock</div>
          </div>
          <div>
            <label for="co-served" class="block text-[11px] font-extrabold text-[#b3122b] mb-1">Patrons Served</label>
            <input id="co-served" name="served_portions" type="number" min="0" max="500" step="1" value="${initServed}" required class="kms-input w-full text-base font-black text-center py-2 border-[#b3122b]" />
            <div class="text-[10px] text-slate-500 mt-0.5">Updates Attendance &amp; Forecast</div>
          </div>
          <div class="flex flex-col justify-center items-center p-2 rounded-lg bg-white border border-slate-200">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Leftovers Remaining</div>
            <div id="co-leftover-banner" class="text-2xl font-black text-emerald-700 mt-0.5">${initLeftover} <span class="text-xs font-bold text-slate-500">portions</span></div>
            <div id="co-leftover-sub" class="text-[10px] text-slate-500">${initCooked} cooked &minus; ${initServed} served</div>
          </div>
        </div>
      </div>

      <!-- STEP 2: What to Save, Where It Goes & How It Is Tagged -->
      <div class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-800">Step 2: What to Save, Where It Goes &amp; How to Tag It</h3>
            <p class="text-[11px] text-slate-500">Everything marked <strong>Save &amp; Tag</strong> is logged automatically to <strong>Date Labels &amp; Salad Bar</strong> with its location and expiration date.</p>
          </div>
          <label class="text-[11px] font-bold text-slate-700">Cooled Temp (°F):
            <input id="co-leftover-temp" name="leftover_temp" type="number" step="1" placeholder="e.g. 38" class="kms-input w-16 text-xs py-1 ml-1 text-center font-bold" />
          </label>
        </div>

        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-emerald-50 text-[10px] uppercase text-emerald-950">
                <th class="py-1.5 px-2">Food Item &amp; Recommendation</th>
                <th class="py-1.5 px-1.5 text-center">Per Patron</th>
                <th class="py-1.5 px-1.5 text-center">Leftover Qty</th>
                <th class="py-1.5 px-1.5">Save / Toss</th>
                <th class="py-1.5 px-2">Where Stored, Pan &amp; Expires</th>
              </tr>
            </thead>
            <tbody id="co-leftover-tbody" class="divide-y divide-[var(--line)]">
              ${componentSeeds.map((c, idx) => buildLeftoverRowHtml(c, idx, initCooked, initServed)).join('')}
            </tbody>
          </table>
        </div>
        <button type="button" id="btn-co-add-leftover" class="kms-btn-alt px-2.5 py-1 text-[11px] font-bold">+ Add Extra Item to Save &amp; Tag</button>

        <!-- Live Physical Day-Dot Label Preview -->
        <div class="p-3 rounded-xl border-2 border-dashed border-[#1b365d]/40 bg-amber-50/40 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#1b365d]">Exact Day-Dot Labels to Write &amp; Stick on Containers</div>
              <div class="text-[10px] text-slate-600">Copy these exact tags onto your Day-Dot stickers — they will also appear in your Storage &amp; Expiration Log.</div>
            </div>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-[#1b365d] text-white">Initials: ${esc(staffInitials)}</span>
          </div>
          <div id="co-tag-preview-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
        </div>
      </div>

      <!-- STEP 3: Living Stock Deduction (Foolproof Double-Deduction Lock) -->
      <div class="space-y-2">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Step 3: Living Stock Update (Based on Cooked Batch)</div>

        ${alreadyDeducted ? `
          <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-2">
            <div class="font-extrabold">✓ Living Stock was already deducted for this date — saving will NOT double-deduct.</div>
            <details class="text-[11px]">
              <summary class="cursor-pointer font-bold text-emerald-800 underline">Need to deduct additional items anyway?</summary>
              <label class="flex items-center gap-1.5 font-bold mt-2 text-amber-900">
                <input type="checkbox" id="co-do-deduct" name="do_deduct" />
                <span>Yes, deduct the quantities below from Living Stock again</span>
              </label>
            </details>
          </div>` : (isLeftoversDay ? `
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            <strong>Leftovers Service:</strong> No raw ingredients will be deducted from Living Stock. Mark emptied containers as <strong>Used</strong> in the <strong>Storage &amp; Expiration Log</strong>.
            <input type="checkbox" id="co-do-deduct" name="do_deduct" class="hidden" />
          </div>` : (stockRows.length ? `
          <div class="p-2.5 rounded-lg bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-bold text-[#1b365d]">Will automatically deduct <strong>${linkedStockCount}</strong> matched ingredient(s) from Living Stock for <strong><span id="co-deduct-port-lbl">${initCooked}</span> cooked portions</strong>.</span>
            <label class="flex items-center gap-1.5 font-bold text-[#1b365d] cursor-pointer">
              <input type="checkbox" id="co-do-deduct" name="do_deduct" checked />
              <span>Update Living Stock</span>
            </label>
          </div>
          <details class="border border-[var(--line)] rounded-lg overflow-hidden">
            <summary class="px-3 py-2 bg-slate-50 font-bold text-slate-700 cursor-pointer">Review / Adjust Exact Stock Amounts to Deduct (${linkedStockCount} matched)</summary>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-100 text-[10px] uppercase text-slate-700">
                    <th class="py-1.5 px-2.5">Recipe Ingredient</th>
                    <th class="py-1.5 px-2.5">Scaled Amount</th>
                    <th class="py-1.5 px-2.5">Living Stock Item</th>
                    <th class="py-1.5 px-2.5 text-center">On Hand</th>
                    <th class="py-1.5 px-2.5 text-right">Deduct</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--line)]">
                  ${stockRows.map(r => `
                    <tr data-co-ing-row="${r.idx}" data-base-servings="${Number(rec.base_servings) || 40}" data-base-qty="${Number(r.g.qty) || 0}" data-per100="${Number(r.g.per100) || 0}" data-ing-unit="${esc(r.g.unit || '')}">
                      <td class="py-1.5 px-2.5 font-bold">${esc(r.g.name)}</td>
                      <td class="py-1.5 px-2.5 text-slate-600" data-co-kitchen-amt>${esc(r.kitchenAmt)}</td>
                      <td class="py-1.5 px-2.5">
                        ${r.inv
                          ? `<span class="font-semibold text-[#1b365d]">${esc(r.inv.name)}</span> <span class="text-[10px] text-slate-500">(${esc(r.inv.location || '')})</span>`
                          : '<span class="text-amber-700 italic">Not linked</span>'}
                      </td>
                      <td class="py-1.5 px-2.5 text-center font-semibold">${r.inv ? `${fmtNum(r.inv.on_hand)} ${esc(r.inv.unit || '')}` : '—'}</td>
                      <td class="py-1.5 px-2.5 text-right">
                        ${r.inv
                          ? `<div class="inline-flex items-center gap-1">
                              <input type="number" step="0.01" min="0" data-co-deduct-id="${esc(r.inv.id)}" value="${r.pullQty}" class="kms-input w-20 text-right font-bold py-1 text-xs" />
                              <span class="text-[10px] text-slate-500 w-12 text-left">${esc(r.inv.unit || '')}</span>
                            </div>`
                          : '<span class="text-slate-400">—</span>'}
                      </td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </details>` : `
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            No standardized recipe is linked to this date — saving will log attendance and storage tags without changing Living Stock.
            <input type="checkbox" id="co-do-deduct" name="do_deduct" class="hidden" />
          </div>`))}
      </div>

      <!-- Submit Footer -->
      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
        <label class="flex items-center gap-1.5 text-[11px] font-bold text-[#1b365d] cursor-pointer">
          <input type="checkbox" id="co-go-to-log" checked />
          <span>Open Storage &amp; Expiration Log after saving</span>
        </label>
        <div class="flex items-center gap-2">
          <button type="button" id="btn-co-cancel" class="kms-btn-alt px-4 py-2 text-xs font-bold">Cancel</button>
          <button type="submit" class="px-5 py-2.5 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">
            ${alreadyDeducted ? 'Save Attendance &amp; Storage Tags' : 'Finish Closeout &amp; Log Storage Tags'}
          </button>
        </div>
      </div>
    </form>
  `);

  const form = document.getElementById('form-service-closeout');
  if (!form) return;

  const cookedInput = form.querySelector('#co-cooked');
  const servedInput = form.querySelector('#co-served');
  const tempInput = form.querySelector('#co-leftover-temp');
  const bannerEl = form.querySelector('#co-leftover-banner');
  const subEl = form.querySelector('#co-leftover-sub');
  const deductLbl = form.querySelector('#co-deduct-port-lbl');
  const leftTbody = form.querySelector('#co-leftover-tbody');
  const previewGrid = form.querySelector('#co-tag-preview-grid');

  const updateTagPreview = () => {
    if (!previewGrid) return;
    const cooked = Math.max(0, parseInt(cookedInput.value || '0', 10) || 0);
    const served = Math.max(0, parseInt(servedInput.value || '0', 10) || 0);
    const leftP = Math.max(0, cooked - served);
    const tempTxt = (tempInput && tempInput.value.trim()) ? `${tempInput.value.trim()}°F` : '≤41°F';
    const cards = [];
    let seq = existingDayTags;

    form.querySelectorAll('[data-co-left-row]').forEach(tr => {
      const action = tr.querySelector('[data-co-left-action]')?.value || 'NONE';
      const name = (tr.querySelector('[data-co-left-name]')?.value || '').trim();
      const mult = Math.max(0.5, Number(tr.querySelector('[data-co-left-mult]')?.value || 1) || 1);
      const qty = Math.round((Number(tr.querySelector('[data-co-left-qty]')?.value || 0)) * 100) / 100;
      const unit = (tr.querySelector('[data-co-left-unit]')?.value || 'portions').trim();
      const zone = tr.querySelector('[data-co-left-zone]')?.value || 'Walk-In Cooler';
      const container = (tr.querySelector('[data-co-left-container]')?.value || '').trim();
      const exp = calcUseByForZone(ds, zone);

      const expCell = tr.querySelector('[data-co-left-exp]');
      if (expCell) expCell.textContent = action === 'LEFTOVER' ? `Expires: ${dLabel(exp.date)}` : (action === 'WASTE' ? 'Logged to Waste' : 'Skipped');

      if (action !== 'LEFTOVER' || !name || qty <= 0) return;
      seq++;
      const tagCode = `TAG-${tagDateCode}-${String(seq).padStart(2, '0')}`;
      const qtyStr = mult !== 1 ? `${qty} ${unit} (${leftP} portions)` : `${qty} ${unit}`;
      cards.push(`
        <div class="p-2.5 rounded-lg bg-white border border-slate-300 shadow-sm space-y-1 text-[11px]">
          <div class="flex items-center justify-between gap-2 border-b border-slate-200 pb-1">
            <span class="font-mono font-black text-[#1b365d] bg-blue-50 px-1.5 py-0.5 rounded">${esc(tagCode)}</span>
            <span class="font-black text-[#b3122b]">USE BY: ${esc(dLabel(exp.date))}</span>
          </div>
          <div class="font-extrabold text-slate-900">${esc(name)} (Leftover) &mdash; <span class="text-emerald-800">${esc(qtyStr)}</span></div>
          <div class="text-slate-700"><strong>Store In:</strong> ${esc(zone)}${container ? ` &bull; ${esc(container)}` : ''}</div>
          <div class="text-[10px] text-slate-500 flex flex-wrap justify-between gap-1">
            <span>Prepped: ${esc(dLabel(ds))}</span>
            <span>Temp: ${esc(tempTxt)} &bull; By: ${esc(staffInitials)}</span>
          </div>
        </div>`);
    });

    previewGrid.innerHTML = cards.length
      ? cards.join('')
      : '<div class="col-span-full text-[11px] text-slate-500 italic">No leftover containers currently set to "Save &amp; Tag" (enter Cooked &gt; Served or adjust Leftover Qty above).</div>';
  };

  const recalcModal = () => {
    const cooked = Math.max(0, parseInt(cookedInput.value || '0', 10) || 0);
    const served = Math.max(0, parseInt(servedInput.value || '0', 10) || 0);
    const leftP = Math.max(0, cooked - served);
    if (bannerEl) bannerEl.innerHTML = `${leftP} <span class="text-xs font-bold text-slate-500">portions</span>`;
    if (subEl) subEl.textContent = `${cooked} cooked − ${served} served`;
    if (deductLbl) deductLbl.textContent = String(cooked);

    form.querySelectorAll('[data-co-ing-row]').forEach(tr => {
      const baseServ = Math.max(1, Number(tr.getAttribute('data-base-servings')) || 40);
      const baseQty = Number(tr.getAttribute('data-base-qty')) || 0;
      const per100 = Number(tr.getAttribute('data-per100')) || 0;
      const ingUnit = tr.getAttribute('data-ing-unit') || '';
      const scale = cooked / baseServ;
      const kCell = tr.querySelector('[data-co-kitchen-amt]');
      if (kCell) kCell.textContent = formatKitchenAmt(baseQty * scale, ingUnit);
      const qtyInp = tr.querySelector('[data-co-deduct-id]');
      if (qtyInp) {
        const pull = per100 > 0 ? ((per100 * cooked) / 100) : (baseQty * scale);
        qtyInp.value = Math.round(pull * 100) / 100;
      }
    });

    form.querySelectorAll('[data-co-left-row]').forEach(tr => {
      const mult = Math.max(0.5, Number(tr.querySelector('[data-co-left-mult]')?.value || 1) || 1);
      const ckU = Math.round(cooked * mult * 100) / 100;
      const svU = Math.round(served * mult * 100) / 100;
      const lfU = Math.max(0, Math.round((ckU - svU) * 100) / 100);
      const mathCell = tr.querySelector('[data-co-left-math]');
      if (mathCell) mathCell.textContent = `${ckU}/${svU}`;
      const qInp = tr.querySelector('[data-co-left-qty]');
      if (qInp) qInp.value = lfU;
    });

    updateTagPreview();
  };

  cookedInput?.addEventListener('input', recalcModal);
  servedInput?.addEventListener('input', recalcModal);
  tempInput?.addEventListener('input', updateTagPreview);
  form.addEventListener('input', (ev) => {
    if (!ev.target) return;
    if (ev.target.hasAttribute('data-co-left-mult')) recalcModal();
    else if (ev.target.hasAttribute('data-co-left-name') || ev.target.hasAttribute('data-co-left-qty') || ev.target.hasAttribute('data-co-left-unit') || ev.target.hasAttribute('data-co-left-container')) updateTagPreview();
  });
  form.addEventListener('change', (ev) => {
    if (!ev.target) return;
    if (ev.target.hasAttribute('data-co-left-action') || ev.target.hasAttribute('data-co-left-zone')) updateTagPreview();
  });

  form.querySelector('#btn-co-cancel')?.addEventListener('click', () => closeModal());
  form.querySelector('#btn-co-open-storage-log')?.addEventListener('click', () => {
    closeModal();
    state.activeTab = STORAGE_TAB_ID;
    if (typeof onDone === 'function') onDone({ navigatedOnly: true });
  });
  form.querySelector('#btn-co-add-leftover')?.addEventListener('click', () => {
    if (!leftTbody) return;
    const cooked = Math.max(0, parseInt(cookedInput.value || '0', 10) || 0);
    const served = Math.max(0, parseInt(servedInput.value || '0', 10) || 0);
    const nextIdx = leftTbody.querySelectorAll('[data-co-left-row]').length;
    leftTbody.insertAdjacentHTML('beforeend', buildLeftoverRowHtml({
      name: '', perPatron: 1, unitLabel: 'portions', action: 'LEFTOVER', zone: 'Walk-In Cooler', container: 'Half Pan (Wrapped)', badge: 'Extra Item', badgeCls: 'bg-blue-100 text-blue-900'
    }, nextIdx, cooked, served));
    updateTagPreview();
  });

  updateTagPreview();

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const cooked = Math.max(1, parseInt(cookedInput.value || '0', 10) || 0);
    const served = Math.max(0, parseInt(servedInput.value || '0', 10) || 0);
    const leftPortions = Math.max(0, cooked - served);
    const doDeduct = Boolean(form.querySelector('#co-do-deduct')?.checked);
    const goToLog = Boolean(form.querySelector('#co-go-to-log')?.checked);
    const tempRaw = (tempInput?.value || '').trim();
    const tempVal = tempRaw !== '' ? Number(tempRaw) : null;

    state.transactions = Array.isArray(state.transactions) ? state.transactions : [];
    state.storageTags = Array.isArray(state.storageTags) ? state.storageTags : [];

    let deductedCount = 0;
    if (doDeduct) {
      form.querySelectorAll('[data-co-deduct-id]').forEach(inp => {
        const itemId = inp.getAttribute('data-co-deduct-id');
        const qty = Math.round((Number(inp.value) || 0) * 100) / 100;
        if (!itemId || qty <= 0) return;
        const item = (state.items || []).find(i => i.id === itemId);
        if (!item) return;
        item.on_hand = Math.round(Math.max(0, Number(item.on_hand || 0) - qty) * 100) / 100;
        state.transactions.unshift({
          id: makeId('tx'),
          tx_date: ds,
          tx_type: 'STORE_USE',
          item_id: item.id,
          item_name: item.name,
          unit: item.unit || '',
          qty: -qty,
          source: 'Cooked Service',
          reason: `Cooked for ${cooked} patrons (${served} served): ${mealTitle}`,
          staff_name: staffName,
          note: `Cooked ${cooked} / Served ${served}`
        });
        deductedCount++;
      });
    }

    let savedLeftovers = 0;
    let wasteCount = 0;
    let seq = existingDayTags;
    const nowTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    form.querySelectorAll('[data-co-left-row]').forEach(tr => {
      const action = tr.querySelector('[data-co-left-action]')?.value || 'NONE';
      const compName = (tr.querySelector('[data-co-left-name]')?.value || '').trim();
      const mult = Math.max(0.5, Number(tr.querySelector('[data-co-left-mult]')?.value || 1) || 1);
      const lfQty = Math.round((Number(tr.querySelector('[data-co-left-qty]')?.value || 0)) * 100) / 100;
      const unitLbl = (tr.querySelector('[data-co-left-unit]')?.value || 'portions').trim();
      const zone = tr.querySelector('[data-co-left-zone]')?.value || 'Walk-In Cooler';
      const container = (tr.querySelector('[data-co-left-container]')?.value || '').trim();
      if (!compName || lfQty <= 0 || action === 'NONE') return;

      const qtyText = mult !== 1
        ? `${lfQty} ${unitLbl} (${leftPortions} portions)`
        : `${lfQty} ${unitLbl}`;

      if (action === 'LEFTOVER') {
        seq++;
        const tagCode = `TAG-${tagDateCode}-${String(seq).padStart(2, '0')}`;
        const exp = calcUseByForZone(ds, zone);
        const noteParts = [
          `Tag: ${tagCode}`,
          container ? `Container: ${container}` : '',
          `Source: ${mealTitle} (Cooked ${cooked}, Served ${served})`
        ].filter(Boolean).join(' | ');

        state.storageTags.unshift({
          id: makeId('tag'),
          item_name: `${compName} (Leftover)`,
          tag_category: 'LEFTOVER',
          zone,
          qty_label: qtyText,
          prep_date: ds,
          prep_time: nowTime,
          use_by_date: exp.date,
          temp_f: tempVal,
          notes: noteParts,
          tagged_by: `${staffName} (${staffInitials})`,
          status: 'STORED',
          closed_by: '',
          closed_at: ''
        });
        savedLeftovers++;
      } else if (action === 'WASTE') {
        state.transactions.unshift({
          id: makeId('tx'),
          tx_date: ds,
          tx_type: 'WASTE',
          item_id: '',
          item_name: `${compName} (Cooked Surplus)`,
          unit: unitLbl,
          qty: -lfQty,
          source: 'Post-Service Discard',
          reason: `Cooked surplus not saved (${cooked} cooked / ${served} served)`,
          staff_name: staffName,
          note: mealTitle
        });
        wasteCount++;
      }
    });

    mp.served_portions = served;
    mp.status = 'SERVED';
    mp.logged_by = staffName;
    mp.prep_deducted = Boolean(mp.prep_deducted || deductedCount > 0);
    mp.prep_checked_items = {
      ...(mp.prep_checked_items || {}),
      _closeout: {
        cooked_portions: cooked,
        served_portions: served,
        leftover_portions: leftPortions,
        deducted: Boolean(alreadyDeducted || deductedCount > 0),
        deducted_items: (prevMeta && prevMeta.deducted_items ? prevMeta.deducted_items : 0) + deductedCount,
        leftovers_logged: (prevMeta && prevMeta.leftovers_logged ? prevMeta.leftovers_logged : 0) + savedLeftovers,
        waste_logged: (prevMeta && prevMeta.waste_logged ? prevMeta.waste_logged : 0) + wasteCount,
        updated_at: new Date().toISOString()
      }
    };

    const todayStr = localDateStr();
    (state.menuPlan || []).forEach(m => {
      if (!m || !m.service_date || m.service_date < todayStr) return;
      if (m.status === 'SERVED' || m.status === 'CLOSED') return;
      if (state._manualPlannedDates && state._manualPlannedDates[m.service_date]) return;
      const pred = typeof forecastWeekday === 'function' ? forecastWeekday(m.service_date, m.recipe_id || m.custom_title || '', m.circumstance || 'Normal Day') : 35;
      m.planned_portions = Math.max(10, Math.ceil(((Number(pred) || 35) * 1.05) / 5) * 5);
    });

    if (typeof logActivity === 'function') {
      try {
        logActivity('CLOSEOUT', `${ds} ${mealTitle}: Cooked ${cooked}, Served ${served}, Deducted ${deductedCount} stock item(s), Tagged ${savedLeftovers} container(s)`);
      } catch (_) {}
    }

    if (goToLog && savedLeftovers > 0) {
      state.activeTab = STORAGE_TAB_ID;
    }

    saveState();
    closeModal();
    if (typeof onDone === 'function') {
      onDone({ cooked, served, leftPortions, deductedCount, savedLeftovers, wasteCount });
    }
  });
}
