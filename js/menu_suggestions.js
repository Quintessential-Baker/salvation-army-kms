// js/menu_suggestions.js — Smart Menu Suggestion Engine (FIFO, Living Stock, Attendance Trends & Order Impact)
import {
  localDateStr, addDays, dLabel, serviceDaysBetween,
  getFederalHoliday, esc, fmtNum, uid
} from './utils.js';
import {
  state, getActiveUser, isMgmtOrHigher, isStaffOrHigher,
  getForecastMetrics, forecastWeekday, predictedPortions,
  onOrderQty, getCatalogMetaForItem, syncAdaptivePars,
  saveState, logActivity
} from './state.js';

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

function buildFifoPriorityItems() {
  const today = localDateStr();
  const items = (state.items || []).filter(i => i && !i.discontinued && Number(i.on_hand || 0) > 0);
  const expByItemId = {};

  // Check incoming RECEIVE transactions for earliest expiration dates
  (state.transactions || []).forEach(t => {
    if (!t || !t.item_id || !t.exp_date || t.cleared) return;
    const ds = String(t.exp_date).slice(0, 10);
    if (!expByItemId[t.item_id] || ds < expByItemId[t.item_id]) {
      expByItemId[t.item_id] = ds;
    }
  });

  // Also check active storage tags by name match
  const activeTags = (state.storageTags || []).filter(t => t && t.status === 'STORED' && t.use_by_date);

  return items.map(it => {
    const meta = getCatalogMetaForItem(it);
    const isPerishable = /produce|dairy|milk|deli|fresh|cooler/i.test((meta.cat || '') + ' ' + (it.location || ''));
    const expDate = expByItemId[it.id] || '';
    const daysToExp = expDate ? Math.round((new Date(expDate + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000) : null;
    const tagMatch = activeTags.find(t => String(t.item_name || '').toLowerCase().includes(String(it.name || '').toLowerCase()));
    const onHand = Number(it.on_hand || 0);
    const par = Number(it.par || 0);
    const surplusRatio = par > 0 ? onHand / par : (onHand >= 2 ? 1.5 : 1);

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
    } else if (surplusRatio >= 1.5 || onHand >= 4) {
      urgency += 15;
      badge = `High Stock (${fmtNum(onHand)} ${it.unit || ''})`;
    }

    return { item: it, urgency, badge, onHand, expDate, daysToExp };
  }).filter(x => x.urgency > 0).sort((a, b) => b.urgency - a.urgency);
}

export function computeSmartMenuSuggestions(targetYm) {
  const today = localDateStr();
  const fc = getForecastMetrics();
  const targetPortions = Math.max(30, Math.round(fc.avgRecent || predictedPortions(today) || 65));
  const fifoList = buildFifoPriorityItems();
  const fifoMap = {};
  fifoList.forEach(f => { fifoMap[f.item.id] = f; });

  const serviceDays = getMonthServiceDays(targetYm);
  const existingPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];
  const openDays = serviceDays.filter(ds => {
    const mp = existingPlan.find(m => m.service_date === ds);
    return !mp || (mp.status !== 'CLOSED' && !mp.recipe_id && !mp.custom_title);
  });

  // Track historical attendance & recency per recipe
  const histByRec = {};
  existingPlan.forEach(m => {
    if (!m || !m.recipe_id) return;
    if (!histByRec[m.recipe_id]) histByRec[m.recipe_id] = { servedSum: 0, servedCnt: 0, lastDate: '', inTargetMonth: 0 };
    const h = histByRec[m.recipe_id];
    if (m.status === 'SERVED' && Number(m.served_portions || 0) > 0) {
      h.servedSum += Number(m.served_portions);
      h.servedCnt++;
    }
    if (m.service_date && (!h.lastDate || m.service_date > h.lastDate)) h.lastDate = m.service_date;
    if (String(m.service_date || '').startsWith(targetYm)) h.inTargetMonth++;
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
        ? Math.round(((Number(g.per100) * targetPortions) / 100) * 100) / 100
        : Math.round((Number(g.qty || 0) * scale) * 100) / 100;
      const avail = Math.round((Number(it.on_hand || 0) + Number(onOrderQty(it.id) || 0)) * 100) / 100;

      if (avail >= needed) {
        coveredCount++;
        if (fifoMap[it.id]) {
          fifoScore += fifoMap[it.id].urgency;
          usesFifo.push({ name: it.name, badge: fifoMap[it.id].badge, onHand: it.on_hand, unit: it.unit });
        }
      } else {
        const deficit = Math.round((needed - avail) * 100) / 100;
        const meta = getCatalogMetaForItem(it);
        const packQty = Math.max(1, Number(meta.packQty || 1));
        const orderQty = Math.max(1, Math.ceil(deficit / packQty));
        needsOrder.push({
          itemId: it.id,
          name: it.name,
          deficit,
          baseUnit: it.unit || meta.baseUnit || 'ea',
          orderQty,
          orderUnit: meta.orderUnit || it.unit || 'cs',
          vendor: meta.vendor || 'Jordan Banana',
          estCost: Math.round(orderQty * Number(meta.casePrice || meta.unitPrice || it.unit_price || 0) * 100) / 100
        });
      }
    });

    const coveragePct = linked.length ? Math.round((coveredCount / linked.length) * 100) : 50;
    const h = histByRec[rec.id] || { servedSum: 0, servedCnt: 0, lastDate: '', inTargetMonth: 0 };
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

    // Variety bonus: prefer recipes not already scheduled in the target month
    const varietyScore = h.inTargetMonth === 0 ? 10 : Math.max(0, 6 - h.inTargetMonth * 3);
    const stockScore = Math.round((coveragePct / 100) * 40);
    const fifoPoints = Math.min(30, Math.round(fifoScore * 0.6));
    const totalScore = Math.min(100, stockScore + fifoPoints + popScore + varietyScore);
    const estOrderTotal = Math.round(needsOrder.reduce((s, n) => s + Number(n.estCost || 0), 0) * 100) / 100;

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
      lastDate: h.lastDate
    };
  }).sort((a, b) => b.totalScore - a.totalScore);

  return { targetYm, targetPortions, fifoList, serviceDays, openDays, scored };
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
    note: 'Scheduled via Smart Menu Suggestions',
    logged_by: (user && user.name) || 'Staff'
  };
  if (idx !== -1) state.menuPlan[idx] = { ...state.menuPlan[idx], ...entry };
  else state.menuPlan.push(entry);
  return true;
}

export function renderSmartMenuPanel(host) {
  if (!host) return;
  const months = getMonthChoices();
  if (!state._smartMenuMonth) state._smartMenuMonth = months[1].ym; // Default to Next Month
  const targetYm = state._smartMenuMonth;
  const collapsed = Boolean(state._smartMenuCollapsed);
  const isMgr = isMgmtOrHigher();
  const canEdit = isStaffOrHigher();

  const data = computeSmartMenuSuggestions(targetYm);
  const monthObj = months.find(m => m.ym === targetYm) || months[1];
  const readyNowCount = data.scored.filter(s => s.needsOrder.length === 0).length;

  host.innerHTML = `
    <div class="kms-card p-4 border-l-4 border-l-[#b3122b] space-y-3 no-print">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="tag tag-OK">Smart Menu Engine</span>
            <h3 class="text-sm font-black text-[#1b365d]">Next-Month Suggestions: FIFO Stock, Popularity &amp; Order Impact</h3>
          </div>
          <p class="text-[11px] opacity-75 mt-0.5">
            Ranks recipes by current Living Stock coverage, FIFO/surplus items to use up, and past attendance trends for <strong>${esc(monthObj.label)}</strong> (${data.openDays.length} open service day${data.openDays.length === 1 ? '' : 's'}).
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <select id="smart-menu-month-sel" class="kms-input text-xs font-bold py-1">
            ${months.map(m => `<option value="${m.ym}" ${m.ym === targetYm ? 'selected' : ''}>${esc(m.label)}${m.isNext ? ' (Next Month)' : ''}</option>`).join('')}
          </select>
          ${canEdit && data.openDays.length > 0 ? `<button type="button" id="btn-smart-autofill-month" class="kms-btn-primary px-3 py-1.5 text-xs">Auto-Fill ${data.openDays.length} Open Days</button>` : ''}
          <button type="button" id="btn-smart-go-orders" class="kms-btn-navy px-3 py-1.5 text-xs">Review Orders &rarr;</button>
          <button type="button" id="btn-smart-toggle" class="kms-btn-alt px-2.5 py-1.5 text-xs">${collapsed ? 'Expand' : 'Hide'}</button>
        </div>
      </div>

      ${collapsed ? '' : `
        <!-- FIFO & Surplus Stock Radar -->
        ${data.fifoList.length ? `
          <div class="p-2.5 rounded-lg border border-amber-200 bg-amber-50/50 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span class="font-extrabold uppercase tracking-wider text-amber-900">Living Stock to Use First (FIFO &amp; High Stock)</span>
              <span class="font-bold text-emerald-800">${readyNowCount} recipe${readyNowCount === 1 ? '' : 's'} ready with zero ordering</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${data.fifoList.slice(0, 10).map(f => `
                <span class="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[11px] font-semibold text-slate-800">
                  <strong>${esc(f.item.name)}</strong> (${fmtNum(f.onHand)} ${esc(f.item.unit || '')}) &middot; <span class="text-[#b3122b]">${esc(f.badge)}</span>
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Top Ranked Recipe Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          ${data.scored.slice(0, 9).map(s => {
            const zeroOrder = s.needsOrder.length === 0;
            return `
              <div class="p-3 rounded-xl border border-[var(--line)] bg-[var(--card)] flex flex-col justify-between gap-2.5 text-xs">
                <div class="space-y-1.5">
                  <div class="flex items-start justify-between gap-2">
                    <div class="font-extrabold text-[#1b365d] leading-snug">${esc(s.rec.name)}</div>
                    <span class="px-2 py-0.5 rounded-full font-black text-[10px] shrink-0 ${s.totalScore >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-[#1b365d]/10 text-[#1b365d]'}">${s.totalScore}% match</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-1">
                    <span class="tag ${zeroOrder ? 'tag-OK' : 'tag-LOW'}">${zeroOrder ? '100% In Stock' : `${s.coveragePct}% In Stock`}</span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">${esc(s.popLabel)}</span>
                    ${s.inTargetMonth > 0 ? `<span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold">Planned &times;${s.inTargetMonth}</span>` : ''}
                  </div>

                  ${s.usesFifo.length ? `
                    <div class="text-[11px] text-emerald-800 leading-snug">
                      <strong>Uses FIFO/Stock:</strong> ${s.usesFifo.slice(0, 3).map(u => esc(u.name)).join(', ')}${s.usesFifo.length > 3 ? ` +${s.usesFifo.length - 3}` : ''}
                    </div>
                  ` : ''}

                  ${zeroOrder ? `
                    <div class="text-[11px] opacity-75">No vendor order needed at ~${data.targetPortions} portions.</div>
                  ` : `
                    <div class="text-[11px] text-amber-900 leading-snug">
                      <strong>To Order (${s.needsOrder.length}):</strong>
                      ${s.needsOrder.slice(0, 2).map(n => `${esc(n.name)} (${n.orderQty} ${esc(n.orderUnit)})`).join(', ')}${s.needsOrder.length > 2 ? ` +${s.needsOrder.length - 2} more` : ''}${isMgr && s.estOrderTotal > 0 ? ` &middot; <strong>~$${s.estOrderTotal.toFixed(2)}</strong>` : ''}
                    </div>
                  `}
                </div>

                ${canEdit ? `
                  <div class="pt-2 border-t border-[var(--line)] flex items-center gap-1.5">
                    ${data.openDays.length ? `
                      <select data-smart-date-for="${esc(s.rec.id)}" class="kms-input flex-1 text-[11px] py-1">
                        ${data.openDays.slice(0, 12).map(ds => `<option value="${ds}">${esc(dLabel(ds))}</option>`).join('')}
                      </select>
                      <button type="button" data-smart-assign="${esc(s.rec.id)}" class="kms-btn-navy px-2.5 py-1 text-[11px] shrink-0">+ Plan</button>
                    ` : `<span class="text-[11px] opacity-65">All ${esc(monthObj.label)} service days are planned.</span>`}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

export function initSmartMenuPanelHooks(renderFn, showToastFn) {
  if (window.__kmsSmartMenuHooksWired) return;
  window.__kmsSmartMenuHooksWired = true;

  function ensureHostAndRender() {
    if (typeof state === 'undefined' || !state || state.isLocked || state.activeTab !== 'menu') return;
    const main = document.getElementById('app-main');
    if (!main) return;
    let host = document.getElementById('kms-smart-menu-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'kms-smart-menu-host';
      host.className = 'mb-4';
      const wrapper = main.firstElementChild;
      if (wrapper && wrapper.children.length > 1) {
        wrapper.insertBefore(host, wrapper.children[1]);
      } else {
        main.prepend(host);
      }
    }
    renderSmartMenuPanel(host);
  }

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'smart-menu-month-sel') {
      state._smartMenuMonth = e.target.value;
      const host = document.getElementById('kms-smart-menu-host');
      if (host) renderSmartMenuPanel(host);
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target?.closest?.('#btn-smart-toggle')) {
      state._smartMenuCollapsed = !state._smartMenuCollapsed;
      const host = document.getElementById('kms-smart-menu-host');
      if (host) renderSmartMenuPanel(host);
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
        logActivity('MENU PLANNED', `Assigned smart suggestion to ${ds}`);
        saveState();
        if (typeof renderFn === 'function') renderFn();
        if (typeof showToastFn === 'function') showToastFn(`Scheduled meal on ${dLabel(ds)} and updated adaptive order targets!`);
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
      if (typeof showToastFn === 'function') showToastFn(`Auto-filled ${filled} open service days for ${ym}! Click "Review Orders" to check shortages.`);
    }
  });

  const mainEl = document.getElementById('app-main');
  if (mainEl) {
    new MutationObserver(() => {
      if (state.activeTab === 'menu' && !document.getElementById('kms-smart-menu-host')) {
        ensureHostAndRender();
      }
    }).observe(mainEl, { childList: true });
  }
  setTimeout(ensureHostAndRender, 180);
}
