// js/service_closeout.js — Simple, Foolproof 3-Step After-Lunch Closeout
import {
  localDateStr, addDays, dLabel, esc, fmtNum, formatKitchenAmt, openModal
} from './utils.js';
import {
  state, saveState, getActiveUser, logActivity, forecastWeekday, dedupeMenuPlanEntries
} from './state.js';

const ZONES = ['Walk-In Cooler', 'Kitchen Cooler', 'Walk-In Freezer', 'Kitchen Freezer', 'Kitchen Dry Goods'];
const CONTAINERS = ['Half Pan', 'Full Pan', 'Quart Container', 'Cambro / Tub', 'Sealed Bag', 'Sheet Pan'];

function makeId(prefix) {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
}

function dismissModal() {
  document.body.classList.remove('printing-modal');
  const closeBtn = document.querySelector('#modal-close, [data-close-modal], .modal-close-btn');
  if (closeBtn) { closeBtn.click(); return; }
  document.querySelectorAll('#modal-overlay, #modal-backdrop, #app-modal, #modal-root, .kms-modal-overlay').forEach(el => {
    el.classList.add('hidden');
    if (el.id === 'modal-root') el.innerHTML = '';
  });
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

function defaultPerPatron(name) {
  if (/hot\s*dog/i.test(String(name || ''))) return 2;
  if (/taco/i.test(String(name || ''))) return 2;
  if (/meatball/i.test(String(name || ''))) return 3;
  if (/fish\s*stick/i.test(String(name || ''))) return 4;
  return 1;
}

function getGuidance(name) {
  const s = String(name || '');
  if (/french\s*fries|fries|tater\s*tot|chips/i.test(s)) {
    return { action: 'WASTE', zone: 'Walk-In Cooler', container: 'Half Pan', hint: 'Recommended: Toss (fried items do not reheat well)' };
  }
  if (/bun|bread|roll|tortilla|biscuit/i.test(s)) {
    return { action: 'LEFTOVER', zone: 'Kitchen Dry Goods', container: 'Sealed Bag', hint: 'Recommended: Save in Sealed Bag (5-day dry)' };
  }
  return { action: 'LEFTOVER', zone: 'Walk-In Cooler', container: 'Half Pan', hint: 'Recommended: Cool & Save in Walk-In (7-day ServSafe)' };
}

function calcUseBy(prepDate, zone) {
  const z = String(zone || '');
  if (/freezer/i.test(z)) return { date: addDays(prepDate, 30), label: '30-Day Freezer' };
  if (/dry/i.test(z)) return { date: addDays(prepDate, 4), label: '5-Day Dry' };
  return { date: addDays(prepDate, 6), label: '7-Day Cooler' };
}

function calcStockPull(g, rec, cookedPortions) {
  const base = Math.max(1, Number(rec && rec.base_servings) || 40);
  const scale = cookedPortions / base;
  if (Number(g.per100) > 0) return Math.round(((Number(g.per100) * cookedPortions) / 100) * 100) / 100;
  return Math.round(((Number(g.qty) || 0) * scale) * 100) / 100;
}

export function getCloseoutMeta(mp) {
  return (mp && mp.prep_checked_items && mp.prep_checked_items._closeout) || null;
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
        const pullQty = calcStockPull(g, rec, initCooked);
        const base = Math.max(1, Number(rec.base_servings) || 40);
        const kitchenAmt = formatKitchenAmt((Number(g.qty) || 0) * (initCooked / base), g.unit || '');
        return { idx, g, inv, pullQty, kitchenAmt };
      })
    : [];
  const linkedStockCount = stockRows.filter(r => r.inv).length;

  // Build clean leftover component cards (auto-skipping condiments/spices)
  const seeds = [];
  if (!isLeftoversDay && rec && Array.isArray(rec.ingredients) && rec.ingredients.length) {
    rec.ingredients.forEach((g) => {
      if (/ketchup|mustard|mayo|dressing|salt|pepper|oil|spray|garlic|seasoning|spice|butter/i.test(String(g.name || ''))) return;
      const guide = getGuidance(g.name);
      seeds.push({
        name: g.name,
        perPatron: defaultPerPatron(g.name),
        unitLabel: /hot\s*dog|taco|meatball|biscuit|roll|patty|egg|bun/i.test(String(g.name || '')) ? 'each' : 'portions',
        action: initLeftover > 0 ? guide.action : 'NONE',
        zone: guide.zone,
        container: guide.container,
        hint: guide.hint
      });
    });
  }
  if (!seeds.length) {
    seeds.push({
      name: mealTitle,
      perPatron: 1,
      unitLabel: 'portions',
      action: (!isLeftoversDay && initLeftover > 0) ? 'LEFTOVER' : 'NONE',
      zone: 'Walk-In Cooler',
      container: 'Half Pan',
      hint: isLeftoversDay ? 'Leftovers day — mark emptied containers Used in Storage Log' : 'Recommended: Cool & Save in Walk-In (7-day ServSafe)'
    });
  }

  const buildCardHtml = (c, idx, cooked, served) => {
    const ckU = Math.round(cooked * c.perPatron);
    const svU = Math.round(served * c.perPatron);
    const lfU = Math.max(0, ckU - svU);
    const exp = calcUseBy(ds, c.zone);
    const act = c.action || 'LEFTOVER';
    const showSaveFields = act === 'LEFTOVER';
    const showWasteNote = act === 'WASTE';
    return `
      <div data-co-card="${idx}" data-co-action="${esc(act)}" class="p-3 rounded-xl border ${act === 'LEFTOVER' ? 'border-emerald-300 bg-emerald-50/35' : (act === 'WASTE' ? 'border-amber-300 bg-amber-50/35' : 'border-slate-200 bg-slate-50/60')} space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex-1 min-w-[180px]">
            <input type="text" data-co-name value="${esc(c.name)}" placeholder="Food item name" class="kms-input w-full text-xs font-extrabold py-1 bg-white" />
            <div class="text-[10px] text-slate-600 mt-0.5 flex flex-wrap items-center gap-2">
              <span>${esc(c.hint || '')}</span>
              <span class="font-bold text-[#1b365d]" data-co-math>(${ckU} made &minus; ${svU} served = ${lfU} left)</span>
            </div>
          </div>

          <!-- 3 Foolproof Tap Buttons: Save / Toss / None -->
          <div class="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-white shrink-0" role="group">
            <button type="button" data-co-set-action="LEFTOVER" class="px-3 py-1.5 text-xs font-extrabold ${act === 'LEFTOVER' ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-100'}">Save</button>
            <button type="button" data-co-set-action="WASTE" class="px-3 py-1.5 text-xs font-extrabold border-x border-slate-300 ${act === 'WASTE' ? 'bg-amber-600 text-white' : 'text-slate-700 hover:bg-slate-100'}">Toss</button>
            <button type="button" data-co-set-action="NONE" class="px-3 py-1.5 text-xs font-extrabold ${act === 'NONE' ? 'bg-slate-700 text-white' : 'text-slate-700 hover:bg-slate-100'}">None</button>
          </div>
        </div>

        <!-- Storage & Tag Row (Visible ONLY when Save is selected) -->
        <div data-co-save-fields class="${showSaveFields ? '' : 'hidden'} grid grid-cols-2 sm:grid-cols-12 gap-2 items-end pt-1 border-t border-emerald-200/70">
          <div class="col-span-1 sm:col-span-2">
            <label class="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">Per Patron</label>
            <select data-co-mult class="kms-input w-full text-xs font-bold py-1.5 bg-white">
              ${[1, 2, 3, 4].map(n => `<option value="${n}" ${Number(c.perPatron) === n ? 'selected' : ''}>${n} / patron</option>`).join('')}
            </select>
          </div>
          <div class="col-span-1 sm:col-span-3">
            <label class="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">Leftover Amount</label>
            <div class="flex items-center gap-1">
              <input type="number" step="1" min="0" data-co-qty value="${lfU}" class="kms-input w-16 text-center font-black text-emerald-800 py-1.5 text-xs bg-white" />
              <input type="text" data-co-unit value="${esc(c.unitLabel)}" class="kms-input flex-1 min-w-0 text-xs py-1.5 bg-white" />
            </div>
          </div>
          <div class="col-span-1 sm:col-span-4">
            <label class="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">Where It Goes</label>
            <select data-co-zone class="kms-input w-full text-xs font-bold py-1.5 bg-white">
              ${ZONES.map(z => `<option value="${esc(z)}" ${c.zone === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}
            </select>
          </div>
          <div class="col-span-1 sm:col-span-3">
            <label class="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">Container</label>
            <select data-co-container class="kms-input w-full text-xs font-bold py-1.5 bg-white">
              ${CONTAINERS.map(ct => `<option value="${esc(ct)}" ${c.container === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
            </select>
          </div>
          <div class="col-span-2 sm:col-span-12 flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 text-[11px]">
            <span class="font-bold text-[#1b365d]">Day-Dot Tag: <span class="font-mono bg-blue-50 px-1.5 py-0.5 rounded" data-co-tag-code>TAG-${esc(tagDateCode)}-0${idx + 1}</span> &bull; By <strong>${esc(staffInitials)}</strong></span>
            <span class="font-black text-[#b3122b]" data-co-exp-badge>USE BY: ${esc(dLabel(exp.date))} (${esc(exp.label)})</span>
          </div>
        </div>

        <!-- Toss Summary (Visible ONLY when Toss is selected) -->
        <div data-co-waste-fields class="${showWasteNote ? '' : 'hidden'} flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-200 text-[11px] text-amber-900">
          <span>Will log <strong><span data-co-waste-qty>${lfU}</span> ${esc(c.unitLabel)}</strong> as post-service waste (not saved to cooler).</span>
        </div>
      </div>`;
  };

  openModal(`After-Lunch Closeout — ${dLabel(ds)}`, `
    <form id="form-service-closeout" data-closeout-date="${esc(ds)}" class="space-y-4 text-xs">
      <!-- Clean Header -->
      <div class="p-3 rounded-xl bg-[#1b365d] text-white flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">After-Lunch Closeout &bull; 3 Quick Steps</div>
          <div class="text-sm font-black">${esc(mealTitle)}</div>
        </div>
        <button type="button" id="btn-co-open-storage-log" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold border border-white/25">View Storage Log &rarr;</button>
      </div>

      <!-- STEP 1: Cooked & Served -->
      <div class="space-y-1.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">1. How Many Portions Did You Cook &amp; Serve?</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl border border-[var(--line)] bg-slate-50">
          <div>
            <label for="co-cooked" class="block text-[11px] font-extrabold text-[#1b365d] mb-1">Portions Cooked</label>
            <input id="co-cooked" name="cooked_portions" type="number" min="1" max="500" step="1" value="${initCooked}" required class="kms-input w-full text-lg font-black text-center py-2 bg-white border-[#1b365d]" />
            <div class="text-[10px] text-slate-500 text-center mt-0.5">Deducts raw Living Stock</div>
          </div>
          <div>
            <label for="co-served" class="block text-[11px] font-extrabold text-[#b3122b] mb-1">Patrons Served</label>
            <input id="co-served" name="served_portions" type="number" min="0" max="500" step="1" value="${initServed}" required class="kms-input w-full text-lg font-black text-center py-2 bg-white border-[#b3122b]" />
            <div class="text-[10px] text-slate-500 text-center mt-0.5">Updates Attendance &amp; Forecast</div>
          </div>
          <div class="flex flex-col justify-center items-center p-2 rounded-lg bg-white border border-slate-200">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Leftovers</div>
            <div id="co-leftover-banner" class="text-2xl font-black text-emerald-700 mt-0.5">${initLeftover} <span class="text-xs font-bold text-slate-500">portions</span></div>
            <div id="co-leftover-sub" class="text-[10px] text-slate-500">${initCooked} cooked &minus; ${initServed} served</div>
          </div>
        </div>
      </div>

      <!-- STEP 2: What to Save, Where & How It's Tagged -->
      <div class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-800">2. What Leftovers Are Going Into Storage?</div>
            <div class="text-[11px] text-slate-500">Tap <strong>Save</strong>, <strong>Toss</strong>, or <strong>None</strong> on each item. Saved items are logged automatically with their Day-Dot tag and expiration date.</div>
          </div>
          <label class="text-[11px] font-bold text-slate-700 shrink-0">Cooled Temp (°F):
            <input id="co-leftover-temp" name="leftover_temp" type="number" step="1" placeholder="≤41" class="kms-input w-16 text-xs py-1 ml-1 text-center font-bold bg-white" />
          </label>
        </div>

        <div id="co-cards-list" class="space-y-2">
          ${seeds.map((c, idx) => buildCardHtml(c, idx, initCooked, initServed)).join('')}
        </div>

        <button type="button" id="btn-co-add-card" class="kms-btn-alt px-3 py-1.5 text-[11px] font-bold">+ Add Another Leftover Item</button>
      </div>

      <!-- STEP 3: Automatic Living Stock Status (Quiet & Double-Deduct-Proof) -->
      <div class="space-y-1.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">3. Living Stock Update</div>
        ${alreadyDeducted ? `
          <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold">
            ✓ Living Stock was already updated for ${esc(dLabel(ds))} — saving will only update attendance &amp; storage tags (never double-deducts).
            <input type="checkbox" id="co-do-deduct" class="hidden" />
          </div>` : (isLeftoversDay || !stockRows.length ? `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold">
            ${isLeftoversDay ? 'Leftovers Service — no raw stock to deduct. Mark emptied pans as Used in the Storage Log.' : 'No recipe linked — attendance and storage tags will save without changing Living Stock.'}
            <input type="checkbox" id="co-do-deduct" class="hidden" />
          </div>` : `
          <div class="p-3 rounded-xl bg-blue-50/80 border border-blue-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-bold text-[#1b365d]">✓ Automatically deducts <strong>${linkedStockCount}</strong> raw ingredient(s) from Living Stock for <strong><span id="co-deduct-port-lbl">${initCooked}</span> cooked portions</strong>.</span>
              <input type="checkbox" id="co-do-deduct" checked class="hidden" />
            </div>
            <details class="text-[11px]">
              <summary class="cursor-pointer font-bold text-[#1b365d] underline">Adjust exact stock amounts (optional)</summary>
              <div class="overflow-x-auto mt-2 bg-white rounded-lg border border-blue-200">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-slate-100 text-[10px] uppercase text-slate-700">
                      <th class="py-1.5 px-2.5">Ingredient</th>
                      <th class="py-1.5 px-2.5">Scaled Qty</th>
                      <th class="py-1.5 px-2.5">Stock Item</th>
                      <th class="py-1.5 px-2.5 text-right">Deduct</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[var(--line)]">
                    ${stockRows.map(r => `
                      <tr data-co-ing-row="${r.idx}" data-base-servings="${Number(rec.base_servings) || 40}" data-base-qty="${Number(r.g.qty) || 0}" data-per100="${Number(r.g.per100) || 0}" data-ing-unit="${esc(r.g.unit || '')}">
                        <td class="py-1.5 px-2.5 font-bold">${esc(r.g.name)}</td>
                        <td class="py-1.5 px-2.5 text-slate-600" data-co-kitchen-amt>${esc(r.kitchenAmt)}</td>
                        <td class="py-1.5 px-2.5">${r.inv ? `<span class="font-semibold text-[#1b365d]">${esc(r.inv.name)}</span>` : '<span class="text-slate-400 italic">Not linked</span>'}</td>
                        <td class="py-1.5 px-2.5 text-right">
                          ${r.inv ? `<div class="inline-flex items-center gap-1"><input type="number" step="0.01" min="0" data-co-deduct-id="${esc(r.inv.id)}" value="${r.pullQty}" class="kms-input w-20 text-right font-bold py-0.5 text-xs" /><span class="text-[10px] text-slate-500 w-10 text-left">${esc(r.inv.unit || '')}</span></div>` : '—'}
                        </td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </details>
          </div>`)}
      </div>

      <!-- Clean Footer -->
      <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[var(--line)]">
        <button type="button" id="btn-co-cancel" class="kms-btn-alt px-4 py-2 text-xs font-bold">Cancel</button>
        <button type="submit" class="px-5 py-2.5 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">Complete Closeout</button>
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
  const cardsList = form.querySelector('#co-cards-list');

  const refreshCardStylesAndTags = () => {
    let seq = existingDayTags;
    form.querySelectorAll('[data-co-card]').forEach(card => {
      const act = card.getAttribute('data-co-action') || 'NONE';
      card.classList.remove('border-emerald-300', 'bg-emerald-50/35', 'border-amber-300', 'bg-amber-50/35', 'border-slate-200', 'bg-slate-50/60');
      if (act === 'LEFTOVER') card.classList.add('border-emerald-300', 'bg-emerald-50/35');
      else if (act === 'WASTE') card.classList.add('border-amber-300', 'bg-amber-50/35');
      else card.classList.add('border-slate-200', 'bg-slate-50/60');

      card.querySelectorAll('[data-co-set-action]').forEach(btn => {
        const bAct = btn.getAttribute('data-co-set-action');
        btn.classList.remove('bg-emerald-600', 'bg-amber-600', 'bg-slate-700', 'text-white', 'text-slate-700', 'hover:bg-slate-100');
        if (bAct === act) {
          btn.classList.add(act === 'LEFTOVER' ? 'bg-emerald-600' : (act === 'WASTE' ? 'bg-amber-600' : 'bg-slate-700'), 'text-white');
        } else {
          btn.classList.add('text-slate-700', 'hover:bg-slate-100');
        }
      });

      const saveBox = card.querySelector('[data-co-save-fields]');
      const wasteBox = card.querySelector('[data-co-waste-fields]');
      if (saveBox) saveBox.classList.toggle('hidden', act !== 'LEFTOVER');
      if (wasteBox) wasteBox.classList.toggle('hidden', act !== 'WASTE');

      if (act === 'LEFTOVER') {
        seq++;
        const codeEl = card.querySelector('[data-co-tag-code]');
        if (codeEl) codeEl.textContent = `TAG-${tagDateCode}-${String(seq).padStart(2, '0')}`;
        const zone = card.querySelector('[data-co-zone]')?.value || 'Walk-In Cooler';
        const exp = calcUseBy(ds, zone);
        const expEl = card.querySelector('[data-co-exp-badge]');
        if (expEl) expEl.textContent = `USE BY: ${dLabel(exp.date)} (${exp.label})`;
      }
    });
  };

  const recalcAll = () => {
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

    form.querySelectorAll('[data-co-card]').forEach(card => {
      const mult = Math.max(1, Number(card.querySelector('[data-co-mult]')?.value || 1) || 1);
      const ckU = Math.round(cooked * mult);
      const svU = Math.round(served * mult);
      const lfU = Math.max(0, ckU - svU);
      const mathEl = card.querySelector('[data-co-math]');
      if (mathEl) mathEl.textContent = `(${ckU} made − ${svU} served = ${lfU} left)`;
      const qtyInp = card.querySelector('[data-co-qty]');
      if (qtyInp) qtyInp.value = lfU;
      const wEl = card.querySelector('[data-co-waste-qty]');
      if (wEl) wEl.textContent = String(lfU);
    });

    refreshCardStylesAndTags();
  };

  cookedInput?.addEventListener('input', recalcAll);
  servedInput?.addEventListener('input', recalcAll);

  form.addEventListener('click', (ev) => {
    const actBtn = ev.target?.closest?.('[data-co-set-action]');
    if (actBtn) {
      ev.preventDefault();
      const card = actBtn.closest('[data-co-card]');
      if (card) {
        card.setAttribute('data-co-action', actBtn.getAttribute('data-co-set-action'));
        refreshCardStylesAndTags();
      }
      return;
    }
    if (ev.target?.closest?.('#btn-co-cancel')) {
      dismissModal();
      return;
    }
    if (ev.target?.closest?.('#btn-co-open-storage-log')) {
      dismissModal();
      if (typeof onDone === 'function') onDone({ navigatedOnly: true, openStorage: true });
      return;
    }
    if (ev.target?.closest?.('#btn-co-add-card') && cardsList) {
      const cooked = Math.max(0, parseInt(cookedInput.value || '0', 10) || 0);
      const served = Math.max(0, parseInt(servedInput.value || '0', 10) || 0);
      const nextIdx = cardsList.querySelectorAll('[data-co-card]').length;
      cardsList.insertAdjacentHTML('beforeend', buildCardHtml({
        name: '', perPatron: 1, unitLabel: 'portions', action: 'LEFTOVER', zone: 'Walk-In Cooler', container: 'Half Pan', hint: 'Extra leftover pan or side'
      }, nextIdx, cooked, served));
      refreshCardStylesAndTags();
    }
  });

  form.addEventListener('change', (ev) => {
    if (!ev.target) return;
    if (ev.target.hasAttribute('data-co-mult')) recalcAll();
    else if (ev.target.hasAttribute('data-co-zone')) refreshCardStylesAndTags();
  });

  refreshCardStylesAndTags();

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const cooked = Math.max(1, parseInt(cookedInput.value || '0', 10) || 0);
    const served = Math.max(0, parseInt(servedInput.value || '0', 10) || 0);
    const leftPortions = Math.max(0, cooked - served);
    const doDeduct = Boolean(form.querySelector('#co-do-deduct')?.checked);
    const tempRaw = (tempInput?.value || '').trim();
    const tempVal = tempRaw !== '' ? Number(tempRaw) : null;

    state.transactions = Array.isArray(state.transactions) ? state.transactions : [];
    state.storageTags = Array.isArray(state.storageTags) ? state.storageTags : [];

    // 1. Deduct cooked raw stock (skipped automatically if already deducted)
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

    // 2. Log Saved Leftovers to Storage Log & Tossed Items to Waste
    let savedLeftovers = 0;
    let wasteCount = 0;
    let seq = existingDayTags;
    const nowTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    form.querySelectorAll('[data-co-card]').forEach(card => {
      const act = card.getAttribute('data-co-action') || 'NONE';
      const compName = (card.querySelector('[data-co-name]')?.value || '').trim();
      const mult = Math.max(1, Number(card.querySelector('[data-co-mult]')?.value || 1) || 1);
      const lfQty = Math.round((Number(card.querySelector('[data-co-qty]')?.value || 0)) * 100) / 100;
      const unitLbl = (card.querySelector('[data-co-unit]')?.value || 'portions').trim();
      const zone = card.querySelector('[data-co-zone]')?.value || 'Walk-In Cooler';
      const container = card.querySelector('[data-co-container]')?.value || 'Half Pan';
      if (!compName || lfQty <= 0 || act === 'NONE') return;

      const qtyText = mult !== 1 ? `${lfQty} ${unitLbl} (${leftPortions} portions)` : `${lfQty} ${unitLbl}`;

      if (act === 'LEFTOVER') {
        seq++;
        const tagCode = `TAG-${tagDateCode}-${String(seq).padStart(2, '0')}`;
        const exp = calcUseBy(ds, zone);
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
          notes: `Tag: ${tagCode} | Container: ${container} | Source: ${mealTitle} (Cooked ${cooked}, Served ${served})`,
          tagged_by: `${staffName} (${staffInitials})`,
          status: 'STORED',
          closed_by: '',
          closed_at: ''
        });
        savedLeftovers++;
      } else if (act === 'WASTE') {
        state.transactions.unshift({
          id: makeId('tx'),
          tx_date: ds,
          tx_type: 'WASTE',
          item_id: '',
          item_name: `${compName} (Cooked Surplus)`,
          unit: unitLbl,
          qty: -lfQty,
          source: 'Post-Service Discard',
          reason: `Not saved after lunch (${cooked} cooked / ${served} served)`,
          staff_name: staffName,
          note: mealTitle
        });
        wasteCount++;
      }
    });

    // 3. Update menuPlan attendance & auto-relearn future open dates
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

    saveState();
    dismissModal();
    if (typeof onDone === 'function') {
      onDone({ cooked, served, leftPortions, deductedCount, savedLeftovers, wasteCount, openStorage: savedLeftovers > 0 });
    }
  });
}
