// js/menu_suggestions.js — Dedicated Smart Menu Planner Tab (Current Menu Commitments, FIFO Stock, Trends & Order Impact)
import {
  localDateStr, dLabel, serviceDaysBetween,
  getFederalHoliday, esc, fmtNum, uid
} from './utils.js';
import {
  state, getActiveUser, isMgmtOrHigher, isStaffOrHigher,
  getForecastMetrics, forecastWeekday, predictedPortions,
  demandForDays, onOrderQty, getCatalogMetaForItem, syncAdaptivePars,
  saveState, logActivity
} from './state.js';

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

function getMonthChoices() {
  const now = new Date();
  const out = [];
  for (let offset = 0; offset <= 2; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    out.push({ ym, label, isNext: offset === 1 });
  }
  return out;
}

function getMonthServiceDays(ym) {
  const [y, m] = String(ym).split('-').map(Number);
  const start = `${y}-${String(m).padStart(2, '0')}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const end = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return serviceDaysBetween(start, end).filter(ds => !getFederalHoliday(ds));
}

function getCommittedStockForActiveMenus(targetYm) {
  const today = localDateStr();
  const [y, m] = String(targetYm).split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const targetEnd = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  const horizonEnd = targetEnd > today ? targetEnd : today;

  // All upcoming planned meals from today through the end of the target planning month
  const upcomingPlannedDates = (state.menuPlan || [])
    .filter(mp => mp && mp.service_date >= today && mp.service_date <= horizonEnd && mp.status !== 'SERVED' && mp.status !== 'CLOSED' && mp.recipe_id)
    .map(mp => mp.service_date);

  const uniqueDates = Array.from(new Set(upcomingPlannedDates));
  const committedMap = demandForDays(uniqueDates);
  const committedItemCount = Object.values(committedMap).filter(v => Number(v || 0) > 0).length;

  return {
    plannedMealCount: uniqueDates.length,
    committedMap,
    committedItemCount
  };
}

function buildFifoPriorityItems(committedMap) {
  const today = localDateStr();
  const items = (state.items || []).filter(i => i && !i.discontinued);
  const expByItemId = {};

  (state.transactions || []).forEach(t => {
    if (!t || !t.item_id || !t.exp_date || t.cleared) return;
    const ds = String(t.exp_date).slice(0, 10);
    if (!expByItemId[t.item_id] || ds < expByItemId[t.item_id]) {
      expByItemId[t.item_id] = ds;
    }
  });

  const activeTags = (state.storageTags || []).filter(t => t && t.status === 'STORED' && t.use_by_date);

  return items.map(it => {
    const onHand = round2(it.on_hand || 0);
    const inTransit = round2(onOrderQty(it.id) || 0);
    const committed = round2(committedMap[it.id] || 0);
    const projectedRemaining = Math.max(0, round2(onHand + inTransit - committed));

    // If current planned meals will already consume this item, do not flag it as surplus to use up
    if (projectedRemaining <= 0.01) return null;

    const meta = getCatalogMetaForItem(it);
    const isPerishable = /produce|dairy|milk|deli|fresh|cooler/i.test((meta.cat || '') + ' ' + (it.location || ''));
    const expDate = expByItemId[it.id] || '';
    const daysToExp = expDate ? Math.round((new Date(expDate + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000) : null;
    const tagMatch = activeTags.find(t => String(t.item_name || '').toLowerCase().includes(String(it.name || '').toLowerCase()));
    const par = Number(it.par || 0);
    const surplusRatio = par > 0 ? projectedRemaining / par : (projectedRemaining >= 2 ? 1.5 : 1);

    let urgency = 0;
    let badge = '';
    if (daysToExp !== null && daysToExp <= 14) {
      urgency += daysToExp <= 5 ? 45 : 30;
      badge = daysToExp <= 0 ? 'Expired / Check' : `FIFO: ${daysToExp}d left`;
    } else if (tagMatch) {
      urgency += 28;
      badge = `Tagged: use by ${dLabel(tagMatch.use_by_date)}`;
    } else if (isPerishable) {
      urgency += 20;
      badge = 'Perishable FIFO';
    } else if (surplusRatio >= 1.5 || projectedRemaining >= 4) {
      urgency += 15;
      badge = `Surplus (${fmtNum(projectedRemaining)} ${it.unit || ''})`;
    }

    if (urgency <= 0) return null;
    return { item: it, urgency, badge, onHand, committed, projectedRemaining, expDate, daysToExp };
  }).filter(Boolean).sort((a, b) => b.urgency - a.urgency);
}

export function computeSmartMenuSuggestions(targetYm) {
  const today = localDateStr();
  const fc = getForecastMetrics();
  const targetPortions = Math.max(30, Math.round(fc.avgRecent || predictedPortions(today) || 65));

  const commitment = getCommittedStockForActiveMenus(targetYm);
  const { committedMap, plannedMealCount, committedItemCount } = commitment;

  const fifoList = buildFifoPriorityItems(committedMap);
  const fifoMap = {};
  fifoList.forEach(f => { fifoMap[f.item.id] = f; });

  const serviceDays = getMonthServiceDays(targetYm);
  const existingPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];
  const openDays = serviceDays.filter(ds => {
    const mp = existingPlan.find(m => m.service_date === ds);
    return !mp || (mp.status !== 'CLOSED' && !mp.recipe_id && !mp.custom_title);
  });

  const histByRec = {};
  existingPlan.forEach(m => {
    if (!m || !m.recipe_id) return;
    if (!histByRec[m.recipe_id]) histByRec[m.recipe_id] = { servedSum: 0, servedCnt: 0, lastDate: '', inTargetMonth: 0, upcomingCount: 0 };
    const h = histByRec[m.recipe_id];
    if (m.status === 'SERVED' && Number(m.served_portions || 0) > 0) {
      h.servedSum += Number(m.served_portions);
      h.servedCnt++;
    }
    if (m.service_date && (!h.lastDate || m.service_date > h.lastDate)) h.lastDate = m.service_date;
    if (String(m.service_date || '').startsWith(targetYm)) h.inTargetMonth++;
    if (m.service_date >= today && m.status !== 'CLOSED' && m.status !== 'SERVED') h.upcomingCount++;
  });

  const recipes = (state.recipes || []).filter(r => r && r.name);

  const scored = recipes.map(rec => {
    const ings = Array.isArray(rec.ingredients) ? rec.ingredients : [];
    const linked = ings.filter(g => g && g.inv_id);
    const scale = targetPortions / Math.max(1, Number(rec.base_servings || 65));

    let coveredCount = 0;
    let fifoScore = 0;
    const usesFifo = [];
    const needsOrder = [];

    linked.forEach(g => {
      const it = (state.items || []).find(x => x.id === g.inv_id && !x.discontinued);
      if (!it) return;
      const needed = g.per100
        ? round2((Number(g.per100) * targetPortions) / 100)
        : round2(Number(g.qty || 0) * scale);

      // Subtract ingredients already committed to currently planned meals!
      const rawAvail = round2(Number(it.on_hand || 0) + Number(onOrderQty(it.id) || 0));
      const committed = round2(committedMap[it.id] || 0);
      const projectedAvail = Math.max(0, round2(rawAvail - committed));

      if (projectedAvail >= needed) {
        coveredCount++;
        if (fifoMap[it.id]) {
          fifoScore += fifoMap[it.id].urgency;
          usesFifo.push({ name: it.name, badge: fifoMap[it.id].badge, projectedRemaining: projectedAvail, unit: it.unit });
        }
      } else {
        const deficit = round2(needed - projectedAvail);
        const meta = getCatalogMetaForItem(it);
        const packQty = Math.max(1, Number(meta.packQty || 1));
        const orderQty = Math.max(1, Math.ceil(deficit / packQty));
        needsOrder.push({
          itemId: it.id,
          name: it.name,
          deficit,
          committed,
          baseUnit: it.unit || meta.baseUnit || 'ea',
          orderQty,
          orderUnit: meta.orderUnit || it.unit || 'cs',
          vendor: meta.vendor || 'Jordan Banana',
          estCost: round2(orderQty * Number(meta.casePrice || meta.unitPrice || it.unit_price || 0))
        });
      }
    });

    const coveragePct = linked.length ? Math.round((coveredCount / linked.length) * 100) : 50;
    const h = histByRec[rec.id] || { servedSum: 0, servedCnt: 0, lastDate: '', inTargetMonth: 0, upcomingCount: 0 };
    const avgServed = h.servedCnt > 0 ? Math.round(h.servedSum / h.servedCnt) : 0;
    const mealMult = typeof fc.mealFactor === 'function' ? Number(fc.mealFactor(rec.id) || 1) : 1;

    let popScore = 12;
    let popLabel = 'Balanced';
    if (mealMult >= 1.08 || (avgServed > 0 && avgServed >= targetPortions * 1.05)) {
      popScore = 20;
      popLabel = 'Crowd Favorite';
    } else if (h.servedCnt > 0) {
      popScore = 15;
      popLabel = `Avg ${avgServed} served`;
    } else {
      popScore = 11;
      popLabel = 'Fresh Rotation';
    }

    // Variety bonus: prefer recipes not already scheduled in target month or immediately upcoming
    const varietyScore = h.inTargetMonth === 0
      ? (h.upcomingCount === 0 ? 10 : 7)
      : Math.max(0, 5 - h.inTargetMonth * 3);

    const stockScore = Math.round((coveragePct / 100) * 40);
    const fifoPoints = Math.min(30, Math.round(fifoScore * 0.6));
    const totalScore = Math.min(100, stockScore + fifoPoints + popScore + varietyScore);
    const estOrderTotal = round2(needsOrder.reduce((s, n) => s + Number(n.estCost || 0), 0));

    return {
      rec,
      totalScore,
      coveragePct,
      usesFifo,
      needsOrder,
      estOrderTotal,
      popLabel,
      avgServed,
      inTargetMonth: h.inTargetMonth,
      upcomingCount: h.upcomingCount,
      lastDate: h.lastDate
    };
  }).sort((a, b) => b.totalScore - a.totalScore);

  return {
    targetYm,
    targetPortions,
    plannedMealCount,
    committedItemCount,
    fifoList,
    serviceDays,
    openDays,
    scored
  };
}

function assignRecipeToDate(recipeId, ds) {
  const rec = (state.recipes || []).find(r => r.id === recipeId);
  if (!rec || !ds) return false;
  state.menuPlan = state.menuPlan || [];
  const portions = Math.max(25, forecastWeekday(ds, rec.id) || predictedPortions(ds) || 65);
  const user = typeof getActiveUser === 'function' ? getActiveUser() : null;
  const idx = state.menuPlan.findIndex(m => m.service_date === ds);
  const entry = {
    id: idx !== -1 ? state.menuPlan[idx].id : uid('mp'),
    service_date: ds,
    recipe_id: rec.id,
    custom_title: rec.name,
    menu_type: 'RECIPE',
    planned_portions: portions,
    served_portions: null,
    status: 'PLANNED',
    circumstance: 'Normal Day',
    note: 'Scheduled via Smart Menu Planner',
    logged_by: (user && user.name) || 'Staff'
  };
  if (idx !== -1) state.menuPlan[idx] = { ...state.menuPlan[idx], ...entry };
  else state.menuPlan.push(entry);
  return true;
}

export function renderSmartMenuView(main) {
  if (!main) return;
  const months = getMonthChoices();
  if (!state._smartMenuMonth) state._smartMenuMonth = months[1].ym; // Default to Next Month
  const targetYm = state._smartMenuMonth;
  const filterMode = state._smartMenuFilter || 'ALL';
  const isMgr = isMgmtOrHigher();
  const canEdit = isStaffOrHigher();

  const data = computeSmartMenuSuggestions(targetYm);
  const monthObj = months.find(m => m.ym === targetYm) || months[1];
  const readyNowCount = data.scored.filter(s => s.needsOrder.length === 0).length;
  const fifoMatchCount = data.scored.filter(s => s.usesFifo.length > 0).length;

  const visibleList = data.scored.filter(s => {
    if (filterMode === 'READY') return s.needsOrder.length === 0;
    if (filterMode === 'FIFO') return s.usesFifo.length > 0;
    if (filterMode === 'POPULAR') return s.popLabel === 'Crowd Favorite' || s.avgServed > 0;
    return true;
  });

  main.innerHTML = `
    <div class="space-y-4">
      <!-- Unified Salvation Army Smart Menu Planner Hero Banner -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Adaptive Menu Planning</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">Smart Menu Planner &amp; FIFO Suggestions</h2>
              <div class="text-xs text-white/85 mt-0.5">Subtracts ingredients already committed to your current menu before recommending what to cook next.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            <select id="smart-menu-month-sel" class="px-2.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold border border-slate-300">
              ${months.map(m => `<option value="${m.ym}" ${m.ym === targetYm ? 'selected' : ''}>${esc(m.label)}${m.isNext ? ' (Next Month)' : ''}</option>`).join('')}
            </select>
            ${canEdit && data.openDays.length > 0 ? `<button type="button" id="btn-smart-autofill-month" class="kms-btn-primary px-3 py-1.5 text-xs">Auto-Fill ${data.openDays.length} Open Days</button>` : ''}
            <button type="button" id="btn-smart-go-menu" class="px-3 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Current Menu &rarr;</button>
          </div>
        </div>
      </div>

      <!-- 4-Card Live Planning Intelligence Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">Current Menu Accounted For</div>
          <div class="text-base font-black text-[#1b365d] mt-0.5">${data.plannedMealCount} Planned Meal${data.plannedMealCount === 1 ? '' : 's'}</div>
          <div class="text-[11px] opacity-75 mt-0.5">${data.committedItemCount} stock item${data.committedItemCount === 1 ? '' : 's'} reserved before next-month math</div>
        </div>

        <div class="kms-card p-3.5 border-t-4 border-t-emerald-600">
          <div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">Zero-Order Recipes Ready</div>
          <div class="text-base font-black text-emerald-700 mt-0.5">${readyNowCount} of ${data.scored.length}</div>
          <div class="text-[11px] opacity-75 mt-0.5">100% covered by projected leftover stock</div>
        </div>

        <div class="kms-card p-3.5 border-t-4 border-t-amber-500">
          <div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">Projected FIFO / Surplus</div>
          <div class="text-base font-black text-amber-800 mt-0.5">${data.fifoList.length} Item${data.fifoList.length === 1 ? '' : 's'}</div>
          <div class="text-[11px] opacity-75 mt-0.5">Still on shelf after current menu finishes</div>
        </div>

        <div class="kms-card p-3.5 border-t-4 border-t-[#b3122b]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">${esc(monthObj.label)} Schedule</div>
          <div class="text-base font-black text-[#b3122b] mt-0.5">${data.openDays.length} Open Day${data.openDays.length === 1 ? '' : 's'}</div>
          <div class="text-[11px] opacity-75 mt-0.5">${data.serviceDays.length - data.openDays.length} of ${data.serviceDays.length} service days planned</div>
        </div>
      </div>

      <!-- Projected FIFO & Surplus Stock Radar (After Current Menu Commitments) -->
      <div class="kms-card p-4 space-y-2.5 border-l-4 border-l-amber-500">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Living Stock to Use First (Projected After Current Menu)</h3>
            <p class="text-[11px] opacity-75">Items already spoken for by your current menu have been deducted so only true remaining FIFO/surplus stock appears here.</p>
          </div>
          <button type="button" id="btn-smart-go-orders" class="kms-btn-navy px-3 py-1.5 text-xs no-print">Review 30-Day Orders &rarr;</button>
        </div>
        ${data.fifoList.length ? `
          <div class="flex flex-wrap gap-1.5">
            ${data.fifoList.slice(0, 14).map(f => `
              <span class="px-2.5 py-1 rounded-full bg-amber-50/70 border border-amber-300 text-[11px] font-semibold text-slate-800">
                <strong>${esc(f.item.name)}</strong>: ${fmtNum(f.projectedRemaining)} ${esc(f.item.unit || '')} free${f.committed > 0 ? ` <span class="opacity-65">(${fmtNum(f.committed)} reserved)</span>` : ''} &middot; <span class="text-[#b3122b]">${esc(f.badge)}</span>
              </span>
            `).join('')}
          </div>
        ` : '<p class="text-xs opacity-70">No excess perishable or surplus stock projected after the current menu finishes.</p>'}
      </div>

      <!-- Filter Bar + Ranked Recipe Suggestions Grid -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            <button type="button" data-smart-filter="ALL" class="px-3 py-1 rounded-lg text-xs font-bold border ${filterMode === 'ALL' ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt'}">All Recipes (${data.scored.length})</button>
            <button type="button" data-smart-filter="READY" class="px-3 py-1 rounded-lg text-xs font-bold border ${filterMode === 'READY' ? 'bg-emerald-700 text-white border-emerald-700' : 'kms-btn-alt'}">100% In Stock (${readyNowCount})</button>
            <button type="button" data-smart-filter="FIFO" class="px-3 py-1 rounded-lg text-xs font-bold border ${filterMode === 'FIFO' ? 'bg-amber-600 text-white border-amber-600' : 'kms-btn-alt'}">Clears FIFO/Surplus (${fifoMatchCount})</button>
            <button type="button" data-smart-filter="POPULAR" class="px-3 py-1 rounded-lg text-xs font-bold border ${filterMode === 'POPULAR' ? 'bg-[#b3122b] text-white border-[#b3122b]' : 'kms-btn-alt'}">Popular &amp; Tested</button>
          </div>
          <span class="text-[11px] opacity-75">Calculated at ~<strong>${data.targetPortions}</strong> forecasted portions/day</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          ${visibleList.length === 0
            ? '<div class="kms-card p-6 text-center text-xs opacity-75 md:col-span-2 lg:col-span-3">No recipes match this filter. Try switching back to <strong>All Recipes</strong>.</div>'
            : visibleList.map(s => {
                const zeroOrder = s.needsOrder.length === 0;
                return `
                  <div class="kms-card p-3.5 flex flex-col justify-between gap-3 text-xs">
                    <div class="space-y-2">
                      <div class="flex items-start justify-between gap-2">
                        <div class="font-extrabold text-sm text-[#1b365d] leading-snug">${esc(s.rec.name)}</div>
                        <span class="px-2 py-0.5 rounded-full font-black text-[10px] shrink-0 ${s.totalScore >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-[#1b365d]/10 text-[#1b365d]'}">${s.totalScore}% match</span>
                      </div>

                      <div class="flex flex-wrap items-center gap-1">
                        <span class="tag ${zeroOrder ? 'tag-OK' : 'tag-LOW'}">${zeroOrder ? '100% Free In Stock' : `${s.coveragePct}% Free In Stock`}</span>
                        <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">${esc(s.popLabel)}</span>
                        ${s.inTargetMonth > 0 ? `<span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold">In ${esc(monthObj.label.split(' ')[0])} &times;${s.inTargetMonth}</span>` : ''}
                        ${s.upcomingCount > 0 && s.inTargetMonth === 0 ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">On Current Menu</span>` : ''}
                      </div>

                      ${s.usesFifo.length ? `
                        <div class="p-2 rounded-lg bg-emerald-50/60 border border-emerald-200/80 text-[11px] text-emerald-900 leading-snug">
                          <strong>Uses Surplus/FIFO:</strong> ${s.usesFifo.slice(0, 3).map(u => esc(u.name)).join(', ')}${s.usesFifo.length > 3 ? ` +${s.usesFifo.length - 3}` : ''}
                        </div>
                      ` : ''}

                      ${zeroOrder ? `
                        <div class="text-[11px] opacity-75">Zero vendor ordering needed even after current menu commitments.</div>
                      ` : `
                        <div class="p-2 rounded-lg bg-amber-50/50 border border-amber-200/80 text-[11px] text-amber-950 leading-snug">
                          <strong>Would Need to Order (${s.needsOrder.length}):</strong>
                          ${s.needsOrder.slice(0, 2).map(n => `${esc(n.name)} (${n.orderQty} ${esc(n.orderUnit)})`).join(', ')}${s.needsOrder.length > 2 ? ` +${s.needsOrder.length - 2} more` : ''}${isMgr && s.estOrderTotal > 0 ? ` &middot; <strong>~$${s.estOrderTotal.toFixed(2)}</strong>` : ''}
                        </div>
                      `}
                    </div>

                    ${canEdit ? `
                      <div class="pt-2.5 border-t border-[var(--line)] flex items-center gap-1.5 no-print">
                        ${data.openDays.length ? `
                          <select data-smart-date-for="${esc(s.rec.id)}" class="kms-input flex-1 text-[11px] py-1">
                            ${data.openDays.slice(0, 15).map(ds => `<option value="${ds}">${esc(dLabel(ds))}</option>`).join('')}
                          </select>
                          <button type="button" data-smart-assign="${esc(s.rec.id)}" class="kms-btn-navy px-2.5 py-1 text-[11px] shrink-0">+ Plan</button>
                        ` : `<span class="text-[11px] opacity-65">All ${esc(monthObj.label)} service days are planned.</span>`}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
        </div>
      </div>
    </div>
  `;
}

export function initSmartMenuPanelHooks(renderFn, showToastFn) {
  if (window.__kmsSmartMenuHooksWired) return;
  window.__kmsSmartMenuHooksWired = true;

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'smart-menu-month-sel') {
      state._smartMenuMonth = e.target.value;
      if (state.activeTab === 'menu_planner' && typeof renderFn === 'function') renderFn();
    }
  });

  document.addEventListener('click', (e) => {
    const filterBtn = e.target?.closest?.('[data-smart-filter]');
    if (filterBtn) {
      state._smartMenuFilter = filterBtn.getAttribute('data-smart-filter') || 'ALL';
      if (typeof renderFn === 'function') renderFn();
      return;
    }

    if (e.target?.closest?.('#btn-smart-go-menu')) {
      state.activeTab = 'menu';
      if (typeof renderFn === 'function') renderFn();
      return;
    }

    if (e.target?.closest?.('#btn-smart-go-orders')) {
      try { syncAdaptivePars(30); } catch (_) {}
      state._orderHorizon = 30;
      state.activeTab = 'orders';
      if (typeof renderFn === 'function') renderFn();
      return;
    }

    const assignBtn = e.target?.closest?.('[data-smart-assign]');
    if (assignBtn) {
      const recId = assignBtn.getAttribute('data-smart-assign');
      const sel = document.querySelector(`select[data-smart-date-for="${recId}"]`);
      const ds = sel ? sel.value : '';
      if (assignRecipeToDate(recId, ds)) {
        try { syncAdaptivePars(30); } catch (_) {}
        logActivity('MENU PLANNED', `Scheduled smart suggestion on ${ds}`);
        saveState();
        if (typeof renderFn === 'function') renderFn();
        if (typeof showToastFn === 'function') showToastFn(`Scheduled meal on ${dLabel(ds)} and recalculated remaining stock & order targets!`);
      }
      return;
    }

    if (e.target?.closest?.('#btn-smart-autofill-month')) {
      const ym = state._smartMenuMonth || getMonthChoices()[1].ym;
      const data = computeSmartMenuSuggestions(ym);
      if (!data.openDays.length || !data.scored.length) return;
      const pool = data.scored.map(s => s.rec);
      let filled = 0;
      data.openDays.forEach((ds, idx) => {
        const chosen = pool[idx % pool.length];
        if (chosen && assignRecipeToDate(chosen.id, ds)) filled++;
      });
      try { syncAdaptivePars(30); } catch (_) {}
      logActivity('MENU AUTO-FILLED', `Auto-filled ${filled} open service day(s) for ${ym} using FIFO & trend suggestions`);
      saveState();
      if (typeof renderFn === 'function') renderFn();
      if (typeof showToastFn === 'function') showToastFn(`Auto-filled ${filled} open days for ${ym}! Click "Review 30-Day Orders" to check shortages.`);
    }
  });
}
