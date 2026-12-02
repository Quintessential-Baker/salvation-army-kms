// js/views/menu.js — Menu Planner, Bulk Past/Future Entry & Daily/Weekly/Monthly Printouts

import {
  TEMP_CHECKS, localDateStr, addDays, dLabel, getWeekMonday,
  allMonTueWedFriBetween, serviceDaysBetween, getFederalHoliday,
  esc, fmtNum, formatKitchenAmt, openModal
} from '../utils.js';
import {
  state, isMgmtOrHigher, isStaffOrHigher, forecastWeekday, predictedPortions
} from '../state.js';

export function showMenuPrintSuiteModal(initialPeriod, initialRefDate) {
  const today = localDateStr();
  const period = initialPeriod || state._menuPrintPeriod || 'weekly';
  const refDate = initialRefDate || state._menuPrintDate || today;
  state._menuPrintPeriod = period;
  state._menuPrintDate = refDate;

  const SERVICE_DOWS = new Set([1, 2, 3, 5]); // Mon, Tue, Wed, Fri

  const getMealEntry = (ds) => {
    const hol = getFederalHoliday(ds);
    const dow = new Date(ds + 'T12:00:00').getDay();
    const isServiceDay = SERVICE_DOWS.has(dow);
    const mp = (state.menuPlan || []).find(m => m.service_date === ds);
    const rec = mp && mp.recipe_id ? state.recipes.find(r => r.id === mp.recipe_id) : null;
    let title = (rec ? rec.name : (mp ? mp.custom_title : '')) || '';
    let status = mp ? mp.status : 'PLANNED';
    if (!title) {
      if (hol) {
        title = `Closed — ${hol}`;
        status = 'CLOSED';
      } else if (!isServiceDay) {
        title = dow === 4 ? 'No Hot Lunch Service (Prep, Pantry & Outreach Day)' : 'Weekend — No Community Lunch Service';
        status = 'NON_SERVICE';
      }
    }
    const portions = mp
      ? (status === 'SERVED' ? mp.served_portions : mp.planned_portions)
      : (hol || !isServiceDay ? 0 : forecastWeekday(ds));
    return { ds, dow, isServiceDay, hol, mp, rec, title, status, portions, note: (mp && mp.note) || '' };
  };

  let bodyHtml = '';
  let subtitle = '';

  if (period === 'daily') {
    const e = getMealEntry(refDate);
    const isOff = e.status === 'CLOSED' || e.status === 'NON_SERVICE' || !!e.hol;
    const n = isOff ? 0 : (e.portions || predictedPortions(refDate));
    const f = e.rec ? (n / (e.rec.base_servings || 65)) : 1;
    subtitle = `Daily Kitchen & Dining Menu — ${dLabel(refDate)}`;
    bodyHtml = `
      <div class="space-y-3">
        <div class="p-4 rounded-xl border-2 ${isOff ? 'border-slate-300 bg-slate-50' : 'border-[#1b365d] bg-gradient-to-r from-[#1b365d]/5 via-white to-[#b3122b]/5'} print-keep">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${isOff ? 'bg-slate-200 text-slate-700' : 'bg-[#b3122b] text-white'}">
              ${isOff ? 'Non-Service / Closed Day' : 'Hot Community Lunch • 11:30 AM – 12:30 PM'}
            </span>
            <span class="text-xs font-mono font-bold opacity-70">${esc(refDate)}</span>
          </div>
          <div class="text-xl font-black text-[#1b365d] mt-1.5">${esc(e.title || 'Menu To Be Announced')}</div>
          ${!isOff ? `
            <div class="text-xs opacity-85 mt-1">
              ${e.status === 'SERVED' ? `Actual Served: <strong>${e.portions}</strong>` : `Planned Portions: <strong>${n}</strong>`}
              &bull; Includes Daily Salad Bar, Fresh Bread &amp; Beverage
              ${e.rec && (e.rec.allergens || []).length ? ` &bull; <span class="text-[#b3122b] font-bold">Allergens: ${esc(e.rec.allergens.join(', '))}</span>` : ''}
            </div>
          ` : ''}
          ${e.note ? `<div class="text-xs opacity-75 mt-1 italic">Note: ${esc(e.note)}</div>` : ''}
        </div>
        ${e.rec && !isOff ? `
          <div>
            <div class="font-bold uppercase tracking-wider text-[11px] text-[#1b365d] mb-1">Scaled Kitchen Pull &amp; Ingredients (${n} Portions)</div>
            <table class="w-full text-left border-collapse text-xs border border-[var(--line)]">
              <thead><tr class="bg-[#1b365d] text-white uppercase text-[10px]"><th class="py-1.5 px-2.5">Ingredient</th><th class="py-1.5 px-2.5 text-right">Amount Needed</th></tr></thead>
              <tbody class="divide-y divide-[var(--line)]">
                ${(e.rec.ingredients || []).map(g => `<tr><td class="py-1.5 px-2.5">&#9744; ${esc(g.name)}</td><td class="py-1.5 px-2.5 text-right font-bold">${esc(formatKitchenAmt((g.qty || 0) * f, g.unit))}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          ${(e.rec.steps || []).length ? `
            <div class="p-3 rounded-xl bg-black/5 border border-[var(--line)] space-y-1 print-keep">
              <div class="font-bold uppercase tracking-wider text-[11px] text-[#1b365d]">Preparation &amp; HACCP Directions</div>
              <ol class="list-decimal list-inside space-y-1 leading-relaxed">${e.rec.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
            </div>
          ` : ''}
        ` : (!isOff ? '<p class="text-xs opacity-75">Custom menu entry (no linked recipe ingredients).</p>' : '')}
        <div class="p-3 rounded-xl border border-[var(--line)] bg-black/5 text-[11px] flex flex-wrap justify-between gap-2 print-keep">
          <span>Cook / Lead: ________________________</span>
          <span>Actual Served: ________</span>
          <span>Use Leftovers By: <strong>${dLabel(addDays(refDate, 6))}</strong></span>
        </div>
      </div>
    `;
  } else if (period === 'weekly') {
    const mon = getWeekMonday(refDate);
    const sun = addDays(mon, 6);
    const weekDays = [0, 1, 2, 3, 4, 5, 6].map(offset => addDays(mon, offset));
    subtitle = `Full 7-Day Weekly Menu — ${dLabel(mon)} to ${dLabel(sun)}`;
    bodyHtml = `
      <div class="space-y-2.5">
        <div class="grid grid-cols-1 gap-2">
          ${weekDays.map(ds => {
            const e = getMealEntry(ds);
            const isClosed = e.status === 'CLOSED' || !!e.hol;
            const isNonService = e.status === 'NON_SERVICE' && !e.mp;
            const badgeCls = isClosed
              ? 'bg-[#b3122b] text-white'
              : isNonService
                ? 'bg-slate-200 text-slate-700'
                : 'bg-[#1b365d] text-white';
            const cardCls = isClosed
              ? 'border-[#b3122b]/40 bg-red-50/40'
              : isNonService
                ? 'border-slate-200 bg-slate-50/70'
                : 'border-[#1b365d]/30 bg-white shadow-xs';
            return `
              <div class="p-2.5 rounded-xl border ${cardCls} flex flex-wrap items-center justify-between gap-3 print-keep">
                <div class="flex items-center gap-3 min-w-[165px]">
                  <span class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wide ${badgeCls} text-center min-w-[96px]">
                    ${dLabel(ds).split(',')[0]}
                  </span>
                  <div>
                    <div class="font-bold text-xs">${dLabel(ds)}</div>
                    <div class="text-[10px] font-mono opacity-60">${esc(ds)}</div>
                  </div>
                </div>
                <div class="flex-1 min-w-[200px]">
                  <div class="font-extrabold text-sm ${isClosed ? 'text-[#b3122b]' : isNonService ? 'text-slate-600' : 'text-[#1b365d]'}">${esc(e.title || '— Menu TBD —')}</div>
                  ${!isClosed && !isNonService ? `<div class="text-[11px] opacity-75">Served with Daily Salad Bar, Fresh Bread &amp; Beverage</div>` : ''}
                  ${e.rec && (e.rec.allergens || []).length ? `<div class="text-[10px] font-bold text-[#b3122b]">Allergens: ${esc(e.rec.allergens.join(', '))}</div>` : ''}
                  ${e.note ? `<div class="text-[10px] opacity-75 italic">${esc(e.note)}</div>` : ''}
                </div>
                <div class="text-right shrink-0">
                  ${isClosed
                    ? '<span class="px-2.5 py-1 rounded-full bg-[#b3122b]/10 text-[#b3122b] font-extrabold text-[11px]">CLOSED</span>'
                    : isNonService
                      ? '<span class="px-2.5 py-1 rounded-full bg-slate-200/80 text-slate-600 font-bold text-[10px]">NO LUNCH SERVICE</span>'
                      : `<span class="px-2.5 py-1 rounded-full bg-emerald-600/10 text-emerald-800 font-extrabold text-xs">${e.status === 'SERVED' ? `${e.portions} Served` : `${e.portions || 65} Portions`}</span>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="text-[11px] opacity-80 pt-1.5 border-t border-[var(--line)] flex flex-wrap justify-between gap-2 print-keep">
          <span><strong>Hot Community Lunch:</strong> Mon, Tue, Wed &amp; Fri &bull; 11:30 AM – 12:30 PM (No Lunch Thu/Sat/Sun)</span>
          <span>Menu subject to change based on donations</span>
        </div>
      </div>
    `;
  } else {
    const ym = refDate.slice(0, 7);
    const [yr, mo] = ym.split('-').map(Number);
    const monthName = new Date(yr, mo - 1, 1, 12).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const lastDay = new Date(yr, mo, 0).getDate();
    const firstDow = new Date(yr, mo - 1, 1, 12).getDay(); // 0=Sun..6=Sat
    const mondayOffset = firstDow === 0 ? 6 : firstDow - 1; // Mon=0..Sun=6
    const cells = [];
    for (let i = 0; i < mondayOffset; i++) cells.push(null);
    for (let d = 1; d <= lastDay; d++) {
      const ds = `${ym}-${String(d).padStart(2, '0')}`;
      cells.push(getMealEntry(ds));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

    subtitle = `Full 7-Day Monthly Calendar — ${monthName}`;
    bodyHtml = `
      <div class="space-y-2">
        <table class="w-full text-left border-collapse text-xs table-fixed">
          <thead>
            <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
              <th class="py-1.5 px-1.5 border border-slate-400">Mon (Lunch)</th>
              <th class="py-1.5 px-1.5 border border-slate-400">Tue (Lunch)</th>
              <th class="py-1.5 px-1.5 border border-slate-400">Wed (Lunch)</th>
              <th class="py-1.5 px-1.5 border border-slate-400 bg-slate-700">Thu</th>
              <th class="py-1.5 px-1.5 border border-slate-400">Fri (Lunch)</th>
              <th class="py-1.5 px-1.5 border border-slate-400 bg-slate-700">Sat</th>
              <th class="py-1.5 px-1.5 border border-slate-400 bg-slate-700">Sun</th>
            </tr>
          </thead>
          <tbody>
            ${weeks.map(w => `
              <tr>
                ${w.map(cell => {
                  if (!cell) return `<td class="p-1.5 border border-slate-300 bg-slate-100/70 align-top h-20"></td>`;
                  const dayNum = parseInt(cell.ds.slice(8, 10), 10);
                  const isClosed = cell.status === 'CLOSED' || !!cell.hol;
                  const isNonService = cell.status === 'NON_SERVICE' && !cell.mp;
                  const tdCls = isClosed
                    ? 'bg-red-50/70'
                    : isNonService
                      ? 'bg-slate-50 text-slate-500'
                      : 'bg-white';
                  return `
                    <td class="p-1.5 border border-slate-300 align-top h-20 menu-cal-cell ${tdCls}">
                      <div class="flex items-center justify-between text-[10px] font-bold border-b border-slate-200 pb-0.5 mb-1">
                        <span class="${isClosed ? 'text-[#b3122b]' : isNonService ? 'text-slate-500' : 'text-[#1b365d]'}">${mo}/${dayNum}</span>
                        <span class="font-semibold text-[9px]">${isClosed ? 'CLOSED' : isNonService ? 'Off' : (cell.status === 'SERVED' ? cell.portions + ' srv' : (cell.portions || 65) + ' port')}</span>
                      </div>
                      <div class="text-[10px] font-semibold leading-tight ${isClosed ? 'text-[#b3122b] font-bold' : ''}">${esc(cell.title || 'TBD')}</div>
                      ${cell.note ? `<div class="text-[9px] opacity-70 mt-0.5 leading-tight">${esc(cell.note)}</div>` : ''}
                    </td>
                  `;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="text-[11px] opacity-80 pt-1 flex flex-wrap justify-between gap-2 print-keep">
          <span><strong>The Salvation Army · 313 W. Cunningham St., Butler, PA</strong> &bull; Free Hot Lunch: Mon/Tue/Wed/Fri (11:30 AM – 12:30 PM)</span>
          <span>Daily Salad Bar included with every lunch service</span>
        </div>
      </div>
    `;
  }

  document.body.classList.add('printing-modal');
  openModal('Printable Daily, Weekly & Monthly Menu', `
    <div class="space-y-3 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-black/5 border border-[var(--line)] no-print">
        <div class="flex flex-wrap items-center gap-1.5">
          ${[['daily', 'Daily Sheet'], ['weekly', 'Weekly 7-Day Menu'], ['monthly', 'Monthly 7-Day Calendar']].map(([k, lbl]) => `
            <button type="button" data-menu-print-period="${k}" class="px-3 py-1.5 rounded-lg font-bold border ${period === k ? 'bg-[#b3122b] text-white border-[#b3122b]' : 'border-[var(--line)] kms-btn-alt'}">${lbl}</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-2">
          <label class="font-bold">Date / Month:
            <input id="menu-print-ref-date" type="date" value="${esc(refDate)}" class="kms-input text-xs ml-1" />
          </label>
          <button type="button" onclick="window.print()" class="kms-btn-navy px-3.5 py-1.5 text-xs font-semibold">Print (Letter)</button>
        </div>
      </div>

      <div class="sa-print-shell rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-print-banner bg-[#1b365d] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b-4 border-[#b3122b] print-keep">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div>
              <div class="sa-sub text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Community Meals KMS</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight">${esc(subtitle)}</h2>
            </div>
          </div>
          <div class="sa-meta text-right text-[11px] text-white/90">
            <div class="font-bold">313 West Cunningham St. &bull; Butler, PA</div>
            <div>Community Meals &amp; Outreach Program</div>
          </div>
        </div>
        <div class="p-2.5 bg-white text-slate-900">
          ${bodyHtml}
        </div>
      </div>
    </div>
  `);
}

export function showBulkMenuModal(customStart, customEnd) {
  const today = localDateStr();
  const start = customStart || addDays(today, -30);
  const end = customEnd || addDays(today, 45);
  const dates = allMonTueWedFriBetween(start, end);

  openModal('Bulk Enter & Edit Menus (Past & Future)', `
    <div class="space-y-4 text-xs">
      <details class="p-3 rounded-lg border border-[var(--line)] bg-black/5" open>
        <summary class="font-bold text-sm cursor-pointer">1. Paste Bulk Menu Rows (Past or Future Dates)</summary>
        <p class="opacity-75 mt-1">Paste 1 line per service day: <code>Date, Meal Title, Planned, Served (optional), Notes (optional)</code>. Any title matching a saved recipe links automatically.</p>
        <form id="form-bulk-menu-paste" class="space-y-2 mt-2">
          <textarea name="bulkMenuRaw" rows="4" required placeholder="2026-11-02, Spaghetti & Meatballs with Marinara, 65, 62, Cold morning&#10;2026-11-03, Hearty Beef & Bean Chili, 65, 68&#10;2026-12-01, Chicken Patty Sandwiches & Fries, 65&#10;12/25/2026, CLOSED - Christmas Day, 0, 0" class="kms-input w-full text-xs font-mono"></textarea>
          <button type="submit" class="kms-btn-ok px-4 py-1.5 text-xs font-semibold">Import Pasted Menu Rows</button>
        </form>
      </details>

      <div class="space-y-2.5">
        <div class="flex flex-wrap items-end justify-between gap-2 p-2.5 rounded-lg bg-black/5 border border-[var(--line)]">
          <div class="flex flex-wrap items-end gap-2">
            <label class="font-bold">From<input id="bmenu-start" type="date" value="${esc(start)}" class="kms-input block mt-1 text-xs" /></label>
            <label class="font-bold">To<input id="bmenu-end" type="date" value="${esc(end)}" class="kms-input block mt-1 text-xs" /></label>
            <button type="button" id="btn-bmenu-reload" class="kms-btn-navy px-3 py-1.5 text-xs">Load Dates (${dates.length})</button>
          </div>
          <div class="flex gap-1.5">
            <button type="button" data-bmenu-preset="past60" class="kms-btn-alt px-2.5 py-1 text-[11px]">Past 60d</button>
            <button type="button" data-bmenu-preset="next60" class="kms-btn-alt px-2.5 py-1 text-[11px]">Next 60d</button>
          </div>
        </div>

        <form id="form-bulk-menu-grid" class="space-y-2.5">
          <input type="hidden" name="rangeStart" value="${esc(start)}" />
          <input type="hidden" name="rangeEnd" value="${esc(end)}" />
          <div class="flex items-center justify-between">
            <span class="font-bold text-sm">2. Edit Past &amp; Future Service Days (${dates.length} days)</span>
            <button type="submit" class="kms-btn-primary px-3.5 py-1.5 text-xs font-semibold">Save All Menu Changes</button>
          </div>
          <div class="max-h-72 overflow-y-auto border border-[var(--line)] rounded-lg">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-[var(--line)] bg-black/5 uppercase">
                  <th class="p-1.5 w-32">Date</th>
                  <th class="p-1.5">Linked Recipe (Opt.)</th>
                  <th class="p-1.5">Menu Title / Description</th>
                  <th class="p-1.5 w-16 text-center">Plan</th>
                  <th class="p-1.5 w-16 text-center">Served</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--line)]">
                ${dates.map(ds => {
                  const hol = getFederalHoliday(ds);
                  const mp = (state.menuPlan || []).find(m => m.service_date === ds);
                  const titleVal = mp ? (mp.custom_title || '') : (hol ? `Office Closed (${hol})` : '');
                  const planVal = mp ? (mp.planned_portions || 0) : (hol ? 0 : forecastWeekday(ds));
                  const srvVal = mp && mp.served_portions != null ? mp.served_portions : '';
                  return `
                    <tr class="${ds < today ? 'bg-black/[0.02]' : ''}">
                      <td class="p-1.5 font-mono whitespace-nowrap">
                        <div>${esc(ds)}</div>
                        <div class="text-[10px] opacity-65">${dLabel(ds).split(',')[0]}${hol ? ' · Hol' : ''}</div>
                      </td>
                      <td class="p-1">
                        <select name="rec_${ds}" class="kms-input text-xs max-w-[155px]">
                          <option value="">-- Custom / None --</option>
                          ${state.recipes.map(r => `<option value="${r.id}" ${mp && mp.recipe_id === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
                        </select>
                      </td>
                      <td class="p-1"><input name="title_${ds}" type="text" value="${esc(titleVal)}" placeholder="Meal title..." class="kms-input w-full text-xs font-semibold" /></td>
                      <td class="p-1"><input name="plan_${ds}" type="number" min="0" value="${planVal}" class="kms-input w-16 text-xs text-center" /></td>
                      <td class="p-1"><input name="srv_${ds}" type="number" min="0" value="${srvVal}" placeholder="—" class="kms-input w-16 text-xs text-center font-bold" /></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save All Past &amp; Future Menus</button>
        </form>
      </div>
    </div>
  `);
}

export function renderDailySheet(main, dateStr) {
  const mp = state.menuPlan.find(m => m.service_date === dateStr) || {};
  const rec = state.recipes.find(r => r.id === mp.recipe_id);
  if (!rec) { state.selectedSheetDate = null; renderMenu(main); return; }
  const n = mp.planned_portions || predictedPortions(dateStr);
  const f = n / (rec.base_servings || 65);

  const byLoc = {};
  (rec.ingredients || []).forEach(g => {
    const x = g.inv_id ? state.items.find(i => i.id === g.inv_id) : null;
    if (x && g.per100) {
      (byLoc[x.location] = byLoc[x.location] || []).push({ item: x, amt: (g.per100 * n) / 100 });
    }
  });

  main.innerHTML = `
    <div class="kms-card print-flow p-5 space-y-4">
      <div class="flex flex-wrap gap-2 justify-between items-center no-print">
        <button type="button" id="btn-back-menu" class="kms-btn-alt px-3 py-1.5 text-xs">&larr; Back to Menu</button>
        <button type="button" onclick="window.print()" class="kms-btn-primary px-4 py-1.5 text-xs">Print Daily Sheet (Letter)</button>
      </div>
      <div class="print-keep">
        <div class="text-[11px] font-bold uppercase opacity-65">The Salvation Army Community Meals · Butler, PA</div>
        <h2 class="text-lg font-bold">${dLabel(dateStr)} — ${esc(rec.name)}</h2>
        ${(rec.allergens || []).length ? `<p class="text-xs font-bold text-[#b3122b]">ALLERGENS: ${esc(rec.allergens.join(', '))}</p>` : ''}
        <p class="text-xs mt-1"><strong>Portions Planned: ${n}</strong> &nbsp;|&nbsp; Served: _______ &nbsp;|&nbsp; Cook: ______________</p>
      </div>
      <div>
        <h3 class="text-sm font-bold border-b border-[var(--line)] pb-1 mb-2">Scaled Ingredients</h3>
        <table class="w-full text-xs">
          <thead><tr class="border-b border-[var(--line)] uppercase opacity-65"><th class="py-1 text-left">Ingredient</th><th class="py-1 text-right">Amount Needed</th></tr></thead>
          <tbody>
            ${(rec.ingredients || []).map(g => `<tr class="border-b border-[var(--line)]"><td class="py-1.5">&#9744; ${esc(g.name)}</td><td class="py-1.5 text-right font-bold">${esc(formatKitchenAmt((g.qty || 0) * f, g.unit))}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${(rec.steps || []).length ? `<div class="print-keep"><h3 class="text-sm font-bold mb-1">Directions</h3><ol class="list-decimal pl-5 text-xs space-y-1">${rec.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
      ${Object.keys(byLoc).length ? `
        <div class="print-keep">
          <h3 class="text-sm font-bold border-b border-[var(--line)] pb-1 mb-2">Pull from Storage</h3>
          ${Object.keys(byLoc).map(L => `<div class="mb-2"><div class="text-xs font-bold">${esc(L)}</div>${byLoc[L].map(a => `<div class="text-xs flex justify-between border-b border-[var(--line)] py-1"><span>&#9744; ${esc(a.item.name)}</span><span><strong>${fmtNum(a.amt)} ${esc(a.item.unit)}</strong> (have ${a.item.on_hand})</span></div>`).join('')}</div>`).join('')}
        </div>
      ` : ''}
      <div class="print-keep">
        <h3 class="text-sm font-bold mb-1">Temperature Log</h3>
        <table class="w-full text-xs border-collapse">
          <thead><tr class="border-b border-[var(--line)] font-bold"><th class="py-1 text-left">Check</th><th class="text-left">Limit</th><th class="text-left">Temp °F</th><th class="text-left">Initials</th></tr></thead>
          <tbody>
            ${TEMP_CHECKS.map(c => `<tr class="border-b border-[var(--line)]"><td class="py-1.5">${esc(c[0])}</td><td>${c[1] === 'max' ? '≤' : '≥'} ${c[2]}°F</td><td>________</td><td>______</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      <p class="text-xs print-keep"><strong>Leftover Labels:</strong> Use cooked leftovers by <strong>${dLabel(addDays(dateStr, 6))}</strong> (7-day ServSafe rule).</p>
    </div>
  `;
}

export function renderMenu(main) {
  const today = localDateStr();
  const canEdit = isStaffOrHigher();
  const recipes = Array.isArray(state.recipes) ? state.recipes : [];
  const menuPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];

  const isClosedDay = (mp, ds) => {
    const hol = getFederalHoliday(ds);
    if (mp && mp.status === 'CLOSED') return true;
    if (mp && !mp.recipe_id && mp.menu_type !== 'LEFTOVERS' && /\bclosed\b/i.test(String(mp.custom_title || ''))) return true;
    if (!mp && hol) return true;
    return false;
  };

  const getEntryForDate = (ds) => menuPlan.find(m => m.service_date === ds) || null;

  const getLearnedPlanned = (mp, ds) => {
    const mealRef = mp ? (mp.recipe_id || mp.custom_title || '') : '';
    const circ = mp ? (mp.circumstance || 'Normal Day') : 'Normal Day';
    const pred = forecastWeekday(ds, mealRef, circ) || predictedPortions(ds) || 40;
    return Math.max(10, Math.ceil((pred * 1.05) / 5) * 5);
  };

  const getOpenPlannedPortions = (mp, ds) => {
    if (isClosedDay(mp, ds)) return 0;
    if (mp && mp.status === 'SERVED' && Number(mp.served_portions) > 0) return Number(mp.served_portions);
    const isPinned = Boolean(state._manualPlannedDates && state._manualPlannedDates[ds]);
    if (isPinned && mp && Number(mp.planned_portions) > 0) return Number(mp.planned_portions);
    const learned = getLearnedPlanned(mp, ds);
    if (mp && ds >= today && Number(mp.planned_portions) !== learned) {
      mp.planned_portions = learned;
    }
    return learned;
  };

  // === DAILY KITCHEN PRODUCTION SHEET VIEW ===
  if (state.selectedSheetDate) {
    const ds = state.selectedSheetDate;
    const mp = getEntryForDate(ds);
    const rec = mp && mp.recipe_id ? recipes.find(r => r.id === mp.recipe_id) : null;
    const portions = getOpenPlannedPortions(mp, ds) || 40;
    const scale = rec ? (portions / (Number(rec.base_servings) || 40)) : 1;
    const title = rec ? rec.name : ((mp && mp.custom_title) || 'Unscheduled Service');
    const sides = (mp && mp.note) || (rec && (rec.prep_notes || rec.notes)) || 'Daily Salad Bar · Milk / Iced Tea';
    const allergens = (rec && Array.isArray(rec.allergens) && rec.allergens.length) ? rec.allergens : [];

    main.innerHTML = `
      <div id="kms-menu-planner-root" class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 no-print">
          <button type="button" id="btn-menu-sheet-back" class="kms-btn-alt px-3.5 py-2 text-xs font-bold">&larr; Back to Menu Planner</button>
          <div class="flex items-center gap-2">
            <button type="button" data-mp-print-week="${esc(ds)}" class="kms-btn-alt px-3.5 py-2 text-xs font-bold">Print Weekly Menu</button>
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="kms-btn-navy px-4 py-2 text-xs font-extrabold">Print Daily Sheet (Letter)</button>
          </div>
        </div>

        <div class="kms-card print-flow p-5 space-y-4 border-2 border-[#1b365d]">
          <div class="sa-print-banner bg-[#1b365d] text-white px-4 py-3 rounded-lg flex flex-wrap items-center justify-between gap-2 border-b-4 border-[#b3122b] print-keep">
            <div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Daily Kitchen Production Sheet</div>
              <h2 class="text-lg font-black">${esc(dLabel(ds))} &mdash; ${esc(title)}</h2>
            </div>
            <div class="text-right text-xs">
              <div class="font-black text-base">${portions} Portions</div>
              <div class="opacity-85">${esc((mp && mp.circumstance) || 'Normal Day')}</div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs print-keep">
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Sides, Bread &amp; Service Notes</div>
              <div class="font-semibold text-slate-900 mt-1">${esc(sides)}</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">FDA Big 9 Allergens &amp; HACCP Limits</div>
              <div class="mt-1 flex flex-wrap items-center gap-1.5">
                ${allergens.length ? allergens.map(a => `<span class="px-2 py-0.5 rounded bg-red-100 text-red-900 font-bold text-[11px]">${esc(a)}</span>`).join('') : '<span class="opacity-70">Verify packaged labels on line</span>'}
              </div>
              <div class="text-[11px] text-slate-600 mt-1.5">Cook &ge; ${esc((rec && rec.cook_temp) || '165°F')} &bull; Hot Hold &ge; ${esc((rec && rec.hold_temp) || '135°F')} &bull; Cold Hold &le; 41°F</div>
            </div>
          </div>

          ${rec && (rec.ingredients || []).length ? `
            <div class="print-keep">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d] mb-1.5">Scaled Ingredients (${portions} Portions)</h3>
              <table class="w-full text-left border-collapse text-xs border border-slate-200">
                <thead>
                  <tr class="bg-slate-100 text-[10px] uppercase text-slate-700">
                    <th class="py-1.5 px-2.5">Ingredient</th>
                    <th class="py-1.5 px-2.5">Scaled Amount</th>
                    <th class="py-1.5 px-2.5">Living Stock On Hand</th>
                    <th class="py-1.5 px-2.5">Zone</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  ${rec.ingredients.map(g => {
                    const invId = g.inv_id || g.item_id;
                    const inv = invId ? (state.items || []).find(i => i.id === invId) : null;
                    const amt = formatKitchenAmt((Number(g.qty) || 0) * scale, g.unit || '');
                    return `
                      <tr>
                        <td class="py-1.5 px-2.5 font-semibold">${esc(g.name || (inv && inv.name) || '')}</td>
                        <td class="py-1.5 px-2.5 font-bold text-[#1b365d]">${esc(amt)}</td>
                        <td class="py-1.5 px-2.5">${inv ? `${fmtNum(inv.on_hand)} ${esc(inv.unit || '')}` : '<span class="opacity-50">—</span>'}</td>
                        <td class="py-1.5 px-2.5 opacity-75">${inv ? esc(inv.location || '') : '—'}</td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>` : ''}

          ${rec && (rec.steps || []).length ? `
            <div class="print-keep">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d] mb-1.5">Preparation &amp; Service Steps</h3>
              <ol class="list-decimal pl-5 text-xs space-y-1.5 text-slate-800">
                ${rec.steps.map(s => `<li>${esc(s)}</li>`).join('')}
              </ol>
            </div>` : ''}

          <div class="p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs flex flex-wrap items-center justify-between gap-2 print-keep">
            <span><strong>ServSafe Leftover Day-Dot:</strong> Label cooled leftovers to <strong>Use or Discard by ${esc(dLabel(addDays(ds, 6)))}</strong> (7-day max &le; 41°F).</span>
            <span class="font-bold">Service Hours: 11:30 AM &ndash; 12:30 PM</span>
          </div>
        </div>
      </div>`;
    return;
  }

  // === EXECUTIVE KPI CALCULATIONS (ACCURATE PLANNED PORTIONS, EXCLUDING CLOSED DAYS) ===
  const next45Days = allMonTueWedFriBetween(today, addDays(today, 45));
  const next30Days = allMonTueWedFriBetween(today, addDays(today, 30));

  const openFutureDays = next45Days.filter(ds => !isClosedDay(getEntryForDate(ds), ds));
  const nextOpenDate = openFutureDays.find(ds => {
    const mp = getEntryForDate(ds);
    return !mp || mp.status !== 'SERVED';
  }) || openFutureDays[0] || null;
  const nextOpenMp = nextOpenDate ? getEntryForDate(nextOpenDate) : null;
  const nextOpenPortions = nextOpenDate ? getOpenPlannedPortions(nextOpenMp, nextOpenDate) : 0;
  const nextOpenForecast = nextOpenDate ? (predictedPortions(nextOpenDate) || 0) : 0;

  const next4Open = openFutureDays.filter(ds => {
    const mp = getEntryForDate(ds);
    return !mp || mp.status !== 'SERVED';
  }).slice(0, 4);
  const next4Total = next4Open.reduce((sum, ds) => sum + getOpenPlannedPortions(getEntryForDate(ds), ds), 0);

  const open30 = next30Days.filter(ds => !isClosedDay(getEntryForDate(ds), ds));
  const closed30Count = next30Days.length - open30.length;
  const next30Total = open30.reduce((sum, ds) => sum + getOpenPlannedPortions(getEntryForDate(ds), ds), 0);

  const curMonth = today.slice(0, 7);
  const monthDays = allMonTueWedFriBetween(curMonth + '-01', curMonth + '-31');
  const monthOpenDays = monthDays.filter(ds => !isClosedDay(getEntryForDate(ds), ds));
  const monthServedEntries = monthOpenDays.map(ds => getEntryForDate(ds)).filter(mp => mp && mp.status === 'SERVED');
  const monthServedTotal = monthServedEntries.reduce((sum, mp) => sum + Number(mp.served_portions || 0), 0);

  // === DATE RANGE FILTER (STRICTLY STARTS ON TODAY FOR DEFAULT VIEW) ===
  const rangeMode = state.menuRange || 'upcoming';
  let rangeStart = today;
  let rangeEnd = addDays(today, 28);
  if (rangeMode === 'past30') {
    rangeStart = addDays(today, -30);
    rangeEnd = addDays(today, 28);
  } else if (rangeMode === 'next60') {
    rangeStart = today;
    rangeEnd = addDays(today, 60);
  }
  const visibleDates = allMonTueWedFriBetween(rangeStart, rangeEnd);

  // Group visible dates by week Monday
  const weekGroups = [];
  const weekMap = new Map();
  visibleDates.forEach(ds => {
    const wkMon = getWeekMonday(ds);
    if (!weekMap.has(wkMon)) {
      const grp = { monday: wkMon, friday: addDays(wkMon, 4), dates: [] };
      weekMap.set(wkMon, grp);
      weekGroups.push(grp);
    }
    weekMap.get(wkMon).dates.push(ds);
  });

  const CIRC_OPTIONS = ['Normal Day', 'Holiday Meal', 'Rain / Snow / Cold', 'Food Pantry Day', 'Community Event'];
  const editingServedDate = state._menuEditServedDate || '';

  const renderDayCard = (ds) => {
    const mp = getEntryForDate(ds);
    const hol = getFederalHoliday(ds);
    const closed = isClosedDay(mp, ds);
    const isToday = ds === today;
    const isPast = ds < today;

    if (closed) {
      const closeReason = (mp && mp.custom_title) || (hol ? `Closed — ${hol}` : 'Closed — No Hot Lunch Service');
      return `
        <div class="menu-day-card rounded-xl border border-slate-200 border-l-4 border-l-slate-400 bg-slate-50/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="font-extrabold text-slate-700">${esc(dLabel(ds))}</span>
            ${isToday ? '<span class="px-2 py-0.5 rounded-full bg-[#b3122b] text-white text-[10px] font-extrabold uppercase tracking-wider">TODAY</span>' : ''}
            ${hol ? `<span class="px-2 py-0.5 rounded bg-red-100 text-red-900 text-[10px] font-extrabold uppercase">${esc(hol)}</span>` : ''}
            <span class="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-extrabold uppercase">CLOSED</span>
            <span class="text-slate-600 font-medium truncate">${esc(closeReason)}</span>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span class="text-[11px] font-semibold text-slate-500">0 portions &bull; No Service</span>
            ${canEdit ? `<button type="button" data-mp-reopen="${esc(ds)}" class="kms-btn-alt px-2.5 py-1 text-[11px] font-bold">Reopen Day</button>` : ''}
          </div>
        </div>`;
    }

    const rec = mp && mp.recipe_id ? recipes.find(r => r.id === mp.recipe_id) : null;
    const isLeftovers = Boolean(mp && (mp.menu_type === 'LEFTOVERS' || (!mp.recipe_id && /leftover/i.test(String(mp.custom_title || '')))));
    const isServed = Boolean(mp && mp.status === 'SERVED');
    const isEditingServed = editingServedDate === ds;
    const plannedVal = getOpenPlannedPortions(mp, ds);
    const aiPred = predictedPortions(ds) || 0;
    const circVal = (mp && mp.circumstance) || 'Normal Day';
    const sidesVal = (mp && mp.note) || '';
    const hasMeal = Boolean(rec || isLeftovers || (mp && mp.custom_title));
    const showLeftoverReadyBar = !isServed && ds >= today && (
      isLeftovers || /leftover/i.test(String((mp && mp.custom_title) || '') + ' ' + String((mp && mp.note) || ''))
    );
    let leftoverReadyBarHtml = '';
    if (showLeftoverReadyBar) {
      const validLeftovers = (state.storageTags || [])
        .filter(t => t && t.status === 'STORED' && t.tag_category !== 'SALAD_BAR' && (!t.use_by_date || t.use_by_date >= ds))
        .sort((a, b) => String(a.use_by_date || '').localeCompare(String(b.use_by_date || '')));

      const parsePortions = (lbl) => {
        const s = String(lbl || '');
        const parenM = s.match(/\((\d+(?:\.\d+)?)\s*portions?\)/i);
        if (parenM) return Number(parenM[1]) || 0;
        const portM = s.match(/(\d+(?:\.\d+)?)\s*portions?/i);
        if (portM) return Number(portM[1]) || 0;
        return 0;
      };

      // Group by prep_date and take max portions per day so entrée + side from the same meal are not double-counted
      const byPrepDay = new Map();
      validLeftovers.forEach(t => {
        const key = t.prep_date || t.id;
        const p = parsePortions(t.qty_label);
        byPrepDay.set(key, Math.max(byPrepDay.get(key) || 0, p));
      });
      const estMealPortions = Math.round(Array.from(byPrepDay.values()).reduce((s, n) => s + n, 0));

      let verdictBadge = '';
      let boxCls = 'border-slate-200 bg-slate-50';
      if (!validLeftovers.length) {
        verdictBadge = '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-extrabold text-[10px] uppercase">No Leftovers in Storage — Plan Backup Meal</span>';
        boxCls = 'border-amber-200 bg-amber-50/50';
      } else if (estMealPortions >= plannedVal && estMealPortions > 0) {
        verdictBadge = `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-extrabold text-[10px] uppercase">Enough for Leftovers (~${estMealPortions} of ${plannedVal} portions)</span>`;
        boxCls = 'border-emerald-200 bg-emerald-50/50';
      } else if (estMealPortions > 0) {
        verdictBadge = `<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-extrabold text-[10px] uppercase">Short of Plan (~${estMealPortions} of ${plannedVal} portions — Consider Backup)</span>`;
        boxCls = 'border-amber-200 bg-amber-50/50';
      } else {
        verdictBadge = `<span class="px-2 py-0.5 rounded bg-blue-100 text-[#1b365d] font-extrabold text-[10px] uppercase">${validLeftovers.length} Container${validLeftovers.length === 1 ? '' : 's'} Ready in Storage</span>`;
        boxCls = 'border-blue-200 bg-blue-50/40';
      }

      const chipsHtml = validLeftovers.map(t => {
        const cleanName = String(t.item_name || '').replace(/\s*\(leftover\)\s*/ig, '').trim();
        return `<span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-800 shadow-sm">
          <strong class="text-[#1b365d]">${esc(cleanName)}</strong>${t.qty_label ? ` <span class="text-emerald-800 font-bold">(${esc(t.qty_label)})</span>` : ''}
          <span class="text-slate-500">&bull; ${esc(t.zone || 'Walk-In Cooler')} &bull; Exp ${esc(dLabel(t.use_by_date))}</span>
        </span>`;
      }).join('');

      leftoverReadyBarHtml = `
        <div class="rounded-lg border ${boxCls} p-2.5 space-y-2 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#1b365d]">Leftovers Ready in Storage (${validLeftovers.length})</span>
              ${verdictBadge}
            </div>
            <button type="button" data-mp-open-storage="1" class="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[#1b365d] font-bold text-[11px] no-print">Open Storage Log &rarr;</button>
          </div>
          ${validLeftovers.length
            ? `<div class="flex flex-wrap gap-1.5">${chipsHtml}</div>`
            : '<div class="text-[11px] text-slate-600">No active non-expired leftovers are logged for this date yet. Switch the meal dropdown above to your backup entrée if needed.</div>'}
        </div>`;
    }
    const closeMeta = (mp && mp.prep_checked_items && mp.prep_checked_items._closeout) || null;
    const stockDeducted = Boolean((mp && mp.prep_deducted) || (closeMeta && closeMeta.deducted));
    const selectVal = rec ? rec.id : (isLeftovers ? '__LEFTOVERS__' : '');

    let borderAccent = 'border-l-[#1b365d]';
    let statusBadge = '<span class="px-2 py-0.5 rounded bg-blue-50 text-[#1b365d] border border-blue-200 text-[10px] font-extrabold uppercase">PLANNED</span>';
    if (isServed) {
      borderAccent = 'border-l-emerald-600';
      statusBadge = `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-extrabold uppercase">SERVED &bull; ${Number(mp.served_portions || 0)}</span>`;
    } else if (isToday) {
      borderAccent = 'border-l-[#b3122b]';
    } else if (isLeftovers) {
      borderAccent = 'border-l-amber-500';
      statusBadge = '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase">LEFTOVERS</span>';
    } else if (!hasMeal) {
      borderAccent = 'border-l-slate-300';
      statusBadge = '<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">UNSCHEDULED</span>';
    }

    return `
      <div class="menu-day-card rounded-xl border ${isToday ? 'border-[#b3122b]/50 ring-1 ring-[#b3122b]/20 bg-red-50/15' : 'border-[var(--line)] bg-white'} border-l-4 ${borderAccent} p-3.5 space-y-2.5 shadow-sm">
        <!-- Row 1: Date, Badges & Quick Links -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-black text-[#1b365d]">${esc(dLabel(ds))}</span>
            ${isToday ? '<span class="px-2 py-0.5 rounded-full bg-[#b3122b] text-white text-[10px] font-extrabold uppercase tracking-wider">TODAY</span>' : ''}
            ${statusBadge}${closeMeta ? ` <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-bold">COOKED ${closeMeta.cooked_portions} &bull; ${closeMeta.leftover_portions} LEFT</span>` : ''}${stockDeducted ? ' <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">STOCK UPDATED</span>' : ''}
            ${circVal === 'Holiday Meal' ? '<span class="px-2 py-0.5 rounded bg-red-100 text-[#b3122b] text-[10px] font-extrabold uppercase">HOLIDAY MEAL</span>' : ''}
            ${!rec && !isLeftovers && mp && mp.custom_title ? `<span class="text-xs font-semibold text-slate-700">&mdash; ${esc(mp.custom_title)}</span>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-[11px] no-print">
            ${hasMeal && canEdit ? `<button type="button" data-mp-closeout="${esc(ds)}" class="px-2.5 py-1 rounded-lg ${stockDeducted ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900' : 'bg-[#b3122b] hover:bg-[#991b1b] text-white'} font-bold">${stockDeducted ? 'Stock &amp; Leftovers ✓' : 'Closeout: Stock &amp; Leftovers'}</button>` : ''}
            ${hasMeal ? `<button type="button" data-mp-sheet="${esc(ds)}" class="px-2.5 py-1 rounded-lg bg-[#1b365d]/10 hover:bg-[#1b365d]/20 text-[#1b365d] font-bold">Daily Sheet</button>` : ''}
            <button type="button" data-mp-print-week="${esc(ds)}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Print Week</button>
            ${canEdit ? `
              <button type="button" data-mp-close="${esc(ds)}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 font-semibold">Mark Closed</button>
              ${mp ? `<button type="button" data-mp-clear="${esc(ds)}" class="px-2 py-1 rounded-lg text-red-700 hover:bg-red-50 font-semibold">Clear</button>` : ''}
            ` : ''}
          </div>
        </div>

        <!-- Row 2: Meal Selector + Sides/Notes + Planned & Attendance -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
          <!-- Meal & Sides (7 cols) -->
          <div class="lg:col-span-7 space-y-1.5">
            <select data-mp-recipe="${esc(ds)}" ${!canEdit ? 'disabled' : ''} class="kms-input w-full text-xs font-bold py-1.5">
              <option value="">Choose recipe or meal...</option>
              <option value="__LEFTOVERS__" ${selectVal === '__LEFTOVERS__' ? 'selected' : ''}>Leftovers / Kitchen Choice</option>
              ${recipes.map(r => `<option value="${esc(r.id)}" ${selectVal === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
            </select>
            <input type="text" data-mp-note="${esc(ds)}" value="${esc(sidesVal)}" ${!canEdit ? 'disabled' : ''} placeholder="Sides, bread, dessert &amp; service notes (e.g., Daily Salad Bar · Milk / Iced Tea)" class="kms-input w-full text-[11px] py-1 text-slate-700 bg-slate-50/70" />
          </div>

          <!-- Portions, Condition & Attendance (5 cols) -->
          <div class="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-start justify-end gap-2">
            <div class="w-24 shrink-0">
              <label class="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Planned</label>
              <input type="number" min="0" max="500" step="1" data-mp-planned="${esc(ds)}" value="${plannedVal}" ${!canEdit ? 'disabled' : ''} class="kms-input w-full text-xs font-extrabold text-center py-1.5" />
            </div>

            <div class="w-36 shrink-0">
              <label class="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Condition</label>
              <select data-mp-circ="${esc(ds)}" ${!canEdit ? 'disabled' : ''} class="kms-input w-full text-[11px] py-1.5">
                ${CIRC_OPTIONS.map(c => `<option value="${esc(c)}" ${circVal === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>

            <div class="flex-1 min-w-[140px]">
              <label class="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">Attendance</label>
              ${isServed && !isEditingServed ? `
                <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-extrabold">
                  <span>Served: ${Number(mp.served_portions || 0)}</span>
                  ${canEdit ? `<button type="button" data-mp-edit-served="${esc(ds)}" class="text-[10px] underline font-bold text-emerald-800 hover:text-emerald-950 no-print">Edit</button>` : ''}
                </div>` : `
                <div class="flex items-center gap-1.5">
                  <input type="number" min="0" max="500" step="1" data-mp-served-input="${esc(ds)}" value="${mp && mp.served_portions != null ? mp.served_portions : ''}" placeholder="Count" ${!canEdit ? 'disabled' : ''} class="kms-input w-20 text-xs font-bold text-center py-1.5" />
                  <button type="button" data-mp-log-served="${esc(ds)}" ${!canEdit ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold whitespace-nowrap shadow-sm">${isEditingServed ? 'Save' : 'Served'}</button>
                </div>`}
              ${isPast && !isServed ? '<div class="text-[10px] text-amber-700 font-semibold mt-0.5">Attendance not logged yet</div>' : ''}
            </div>
          </div>
        </div>
        ${leftoverReadyBarHtml}
      </div>`;
  };

  main.innerHTML = `
    <div id="kms-menu-planner-root" class="space-y-4">
      <!-- Branded Header Banner -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Menu Planning &amp; Service Log</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">Community Meals Menu &amp; Attendance Tracker</h2>
              <div class="text-xs text-white/85 mt-0.5">Plan Mon / Tue / Wed / Fri hot lunches (11:30 AM &ndash; 12:30 PM), log actual attendance, and print Letter menus.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <button type="button" id="btn-mp-open-print-suite" class="px-3.5 py-2 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Daily / Weekly / Monthly Menu</button>
            ${canEdit ? '<button type="button" id="btn-mp-open-bulk" class="px-3.5 py-2 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">+ Bulk Enter Menus</button>' : ''}
          </div>
        </div>
      </div>

      <!-- Accurate 4-Card Portion & Service Summary -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="kms-card p-3.5 border-t-4 border-t-[#b3122b]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Next Open Service</div>
          <div class="text-xl font-black text-[#1b365d] mt-0.5">${nextOpenPortions} <span class="text-xs font-bold text-slate-500">planned</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5 truncate">${nextOpenDate ? `${esc(dLabel(nextOpenDate))} &bull; Learned from service history` : 'No upcoming open days'}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Next 4 Open Services</div>
          <div class="text-xl font-black text-[#1b365d] mt-0.5">${next4Total} <span class="text-xs font-bold text-slate-500">portions</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${next4Open.length ? `${esc(dLabel(next4Open[0]))} &ndash; ${esc(dLabel(next4Open[next4Open.length - 1]))}` : '—'}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Next 30 Days (Open Only)</div>
          <div class="text-xl font-black text-[#1b365d] mt-0.5">${next30Total} <span class="text-xs font-bold text-slate-500">portions</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${open30.length} open day${open30.length === 1 ? '' : 's'}${closed30Count > 0 ? ` &bull; ${closed30Count} closed excluded` : ''}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-emerald-600">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Served This Month (${esc(curMonth)})</div>
          <div class="text-xl font-black text-emerald-700 mt-0.5">${monthServedTotal} <span class="text-xs font-bold text-slate-500">meals</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${monthServedEntries.length} of ${monthOpenDays.length} open service days logged</div>
        </div>
      </div>

      <!-- Toolbar: Date Range Tabs & Clean Quick Fill -->
      <div class="kms-card p-3.5 no-print">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs font-bold text-slate-600 mr-1">Show Dates:</span>
            ${[
              ['upcoming', 'Today & Next 4 Weeks'],
              ['next60', 'Next 60 Days'],
              ['past30', 'Past 30 Days + Upcoming']
            ].map(([k, lbl]) => `
              <button type="button" data-mp-range="${k}" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${rangeMode === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]'}">${lbl}</button>
            `).join('')}
          </div>
          <div class="text-[11px] text-slate-500 font-semibold">
            Showing <strong>${visibleDates.length}</strong> Mon/Tue/Wed/Fri dates &bull; Thursdays reserved for Prep &amp; Pantry
          </div>
        </div>

        
      </div>

      <!-- Week-by-Week Service Schedule -->
      <div class="space-y-4">
        ${weekGroups.map(wk => {
          const wkOpen = wk.dates.filter(ds => !isClosedDay(getEntryForDate(ds), ds));
          const wkPortions = wkOpen.reduce((s, ds) => s + getOpenPlannedPortions(getEntryForDate(ds), ds), 0);
          const allClosed = wkOpen.length === 0;
          return `
            <div class="space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2 px-1">
                <div class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">
                  Week of ${esc(dLabel(wk.monday))} &ndash; ${esc(dLabel(wk.friday))}
                </div>
                <div class="text-[11px] font-bold ${allClosed ? 'text-slate-500' : 'text-slate-600'}">
                  ${allClosed ? 'Holiday Break &bull; All Closed (0 portions)' : `${wkOpen.length} open service day${wkOpen.length === 1 ? '' : 's'} &bull; ${wkPortions} total portions`}
                </div>
              </div>
              <div class="space-y-2">
                ${wk.dates.map(renderDayCard).join('')}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}