// js/views/forecasting.js — Planned vs. Actual Attendance Log & Portion Forecasting
import { localDateStr, addDays, dLabel, serviceDaysBetween, allMonTueWedFriBetween, getFederalHoliday, esc } from '../utils.js';
import { state, getForecastMetrics, forecastWeekday, predictedPortions, isStaffOrHigher, dedupeMenuPlanEntries } from '../state.js';

let forecastChart = null;

export function destroyForecastChart() {
  if (forecastChart) {
    try { forecastChart.destroy(); } catch (_) {}
    forecastChart = null;
  }
}

export function renderForecasting(main) {
  destroyForecastChart();

  const today = localDateStr();
  const canEdit = typeof isStaffOrHigher === 'function' ? isStaffOrHigher() : true;
  const fc = getForecastMetrics();
  const recipes = Array.isArray(state.recipes) ? state.recipes : [];
  const menuPlan = dedupeMenuPlanEntries(Array.isArray(state.menuPlan) ? state.menuPlan : []);

  const getMealTitle = (mp) => {
    if (!mp) return 'Unscheduled';
    if (mp.status === 'CLOSED') return mp.custom_title || 'Closed — No Service';
    if (mp.recipe_id) {
      const r = recipes.find(x => x.id === mp.recipe_id);
      if (r && r.name) return r.name;
    }
    if (mp.menu_type === 'LEFTOVERS') return 'Leftovers / Kitchen Choice';
    return mp.custom_title || 'Daily Hot Lunch';
  };

  const isClosedEntry = (mp, ds) => {
    if (mp && mp.status === 'CLOSED') return true;
    if (mp && !mp.recipe_id && mp.menu_type !== 'LEFTOVERS' && /\bclosed\b/i.test(String(mp.custom_title || ''))) return true;
    if (!mp && getFederalHoliday(ds)) return true;
    return false;
  };

  const calcLearnedPrep = (ds, mp, overrideMeal = '', overrideCirc = '') => {
    const mealRef = overrideMeal || (mp ? (mp.recipe_id || mp.custom_title || '') : '');
    const circRef = overrideCirc || (mp ? (mp.circumstance || 'Normal Day') : 'Normal Day');
    const pred = forecastWeekday(ds, mealRef, circRef) || predictedPortions(ds) || 35;
    return {
      expected: Math.max(10, Math.round(pred)),
      prep: Math.max(10, Math.ceil((pred * 1.05) / 5) * 5)
    };
  };

  // === HISTORICAL LOGGED SERVICES (PAST & TODAY ONLY) ===
  const allLoggedDesc = menuPlan
    .filter(m => m && m.service_date && m.service_date <= today && (m.status === 'SERVED' || m.status === 'CLOSED'))
    .sort((a, b) => b.service_date.localeCompare(a.service_date));

  const openServedDesc = allLoggedDesc.filter(m => m.status === 'SERVED' && Number(m.served_portions) > 0);

  // Unlogged Mon/Tue/Wed/Fri dates in the past 7 days (1-week window)
  const weekWindowStart = addDays(today, -7);
  const weekServiceDates = allMonTueWedFriBetween(weekWindowStart, today);
  const unloggedRecentDates = weekServiceDates
    .filter(ds => {
      const m = menuPlan.find(x => x.service_date === ds);
      return !isClosedEntry(m, ds) && (!m || m.status !== 'SERVED');
    })
    .reverse();

  // Planned vs. Actual History Window: '7d' (Last 1 Week — default), '30d', or 'all'
  const histRange = state._fcHistRange || '7d';
  let chartActualRows = [];
  let tableActualRows = [];
  let histCaption = '';

  if (histRange === '7d') {
    const weekEntries = weekServiceDates.map(ds => {
      const mp = menuPlan.find(x => x.service_date === ds) || null;
      const closed = isClosedEntry(mp, ds);
      const served = Boolean(mp && mp.status === 'SERVED' && mp.served_portions != null);
      const planned = closed ? 0 : ((mp && Number(mp.planned_portions) > 0) ? Number(mp.planned_portions) : calcLearnedPrep(ds, mp).prep);
      return {
        service_date: ds,
        mp,
        meal: closed ? ((mp && mp.custom_title) || (getFederalHoliday(ds) ? `Closed — ${getFederalHoliday(ds)}` : 'Closed — No Service')) : getMealTitle(mp),
        planned,
        actual: closed ? 0 : (served ? Number(mp.served_portions) : null),
        isClosed: closed,
        isServed: served,
        circumstance: (mp && mp.circumstance) || (closed ? 'Holiday / Closed' : 'Normal Day'),
        note: (mp && mp.note) || ''
      };
    });
    chartActualRows = weekEntries.filter(r => !r.isClosed);
    tableActualRows = [...weekEntries].reverse();
    histCaption = `Past 1 Week (${dLabel(weekWindowStart)} – ${dLabel(today)})`;
  } else if (histRange === '30d') {
    const cut30 = addDays(today, -30);
    const open30 = openServedDesc.filter(m => m.service_date >= cut30).reverse();
    chartActualRows = open30.map(m => ({
      service_date: m.service_date,
      mp: m,
      meal: getMealTitle(m),
      planned: Number(m.planned_portions || 0),
      actual: Number(m.served_portions || 0),
      isClosed: false,
      isServed: true
    }));
    tableActualRows = allLoggedDesc.filter(m => m.service_date >= cut30).map(m => ({
      service_date: m.service_date,
      mp: m,
      meal: getMealTitle(m),
      planned: m.status === 'CLOSED' ? 0 : Number(m.planned_portions || 0),
      actual: m.status === 'CLOSED' ? 0 : Number(m.served_portions || 0),
      isClosed: m.status === 'CLOSED',
      isServed: m.status === 'SERVED',
      circumstance: m.circumstance || 'Normal Day',
      note: m.note || ''
    }));
    histCaption = `Last 30 Days (${chartActualRows.length} open service days)`;
  } else {
    const recent20 = openServedDesc.slice(0, 20).reverse();
    chartActualRows = recent20.map(m => ({
      service_date: m.service_date,
      mp: m,
      meal: getMealTitle(m),
      planned: Number(m.planned_portions || 0),
      actual: Number(m.served_portions || 0),
      isClosed: false,
      isServed: true
    }));
    tableActualRows = allLoggedDesc.slice(0, 30).map(m => ({
      service_date: m.service_date,
      mp: m,
      meal: getMealTitle(m),
      planned: m.status === 'CLOSED' ? 0 : Number(m.planned_portions || 0),
      actual: m.status === 'CLOSED' ? 0 : Number(m.served_portions || 0),
      isClosed: m.status === 'CLOSED',
      isServed: m.status === 'SERVED',
      circumstance: m.circumstance || 'Normal Day',
      note: m.note || ''
    }));
    histCaption = `Last ${chartActualRows.length} logged open services`;
  }

  // Forecast Accuracy KPI (average absolute variance between planned and actual)
  const varianceSamples = openServedDesc
    .filter(m => Number(m.planned_portions) > 0)
    .slice(0, 20);
  const avgAbsDiff = varianceSamples.length
    ? varianceSamples.reduce((s, m) => s + Math.abs(Number(m.served_portions || 0) - Number(m.planned_portions || 0)), 0) / varianceSamples.length
    : null;
  const accuracyPct = (avgAbsDiff !== null && fc.avgRecent > 0)
    ? Math.max(0, Math.min(100, Math.round((1 - (avgAbsDiff / fc.avgRecent)) * 100)))
    : null;

  // Next open service day
  const upcomingCandidates = allMonTueWedFriBetween(today, addDays(today, 35));
  const nextOpenDate = upcomingCandidates.find(ds => {
    const mp = menuPlan.find(m => m.service_date === ds);
    return !isClosedEntry(mp, ds) && (!mp || mp.status !== 'SERVED');
  }) || upcomingCandidates[0] || today;
  const nextOpenMp = menuPlan.find(m => m.service_date === nextOpenDate) || null;
  const nextOpenCalc = calcLearnedPrep(nextOpenDate, nextOpenMp);
  const nextOpenPlanned = (state._manualPlannedDates && state._manualPlannedDates[nextOpenDate] && nextOpenMp && Number(nextOpenMp.planned_portions) > 0)
    ? Number(nextOpenMp.planned_portions)
    : nextOpenCalc.prep;

  // Weekday plain-English averages
  const dowOrder = ['Mon', 'Tue', 'Wed', 'Fri'];
  const dowStats = dowOrder.map(dn => {
    const factor = (fc.dowFactor && fc.dowFactor[dn]) || 1;
    const avg = Math.round((fc.avgRecent || 30) * factor);
    const pct = Math.round((factor - 1) * 100);
    return { day: dn, avg, pct };
  });
  const busiestDow = [...dowStats].sort((a, b) => b.avg - a.avg)[0];

  // Meal popularity averages from actual served history
  const mealAgg = new Map();
  openServedDesc.forEach(m => {
    const name = getMealTitle(m);
    if (!name || /unscheduled/i.test(name)) return;
    const cur = mealAgg.get(name) || { name, total: 0, count: 0 };
    cur.total += Number(m.served_portions || 0);
    cur.count += 1;
    mealAgg.set(name, cur);
  });
  const topMeals = Array.from(mealAgg.values())
    .map(x => ({ name: x.name, avg: Math.round(x.total / x.count), count: x.count }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 6);

  // Active form date
  const formDate = state._fcFormDate || today;
  const formMp = menuPlan.find(m => m.service_date === formDate) || null;
  const formClosed = Boolean(formMp && formMp.status === 'CLOSED');
  const formStatus = state._fcFormStatusOverride || (formClosed ? 'CLOSED' : 'SERVED');
  const formCalc = calcLearnedPrep(formDate, formMp);
  const formPlannedDisplay = formClosed
    ? 0
    : ((formMp && Number(formMp.planned_portions) > 0) ? Number(formMp.planned_portions) : formCalc.prep);
  const formActualVal = formStatus === 'CLOSED'
    ? 0
    : (formMp && formMp.served_portions != null ? formMp.served_portions : '');
  const formCirc = (formMp && formMp.circumstance) || 'Normal Day';
  const formNote = (formMp && formMp.note) || '';

  // Active view mode: 'actuals' or 'upcoming'
  const viewMode = state._fcViewMode || 'actuals';
  const hz = state.horizon || 'days';
  const whatIfMeal = state._fcMealFilter || '';
  const whatIfCirc = state._fcCircFilter || 'Normal Day';
  const circMult = fc.circFactor ? fc.circFactor(whatIfCirc) : 1;
  const mealMult = (whatIfMeal && fc.mealFactor) ? fc.mealFactor(whatIfMeal) : 1;

  // Upcoming Forecast rows
  let forecastRows = [];
  if (hz === 'days') {
    const days = allMonTueWedFriBetween(today, addDays(today, 30))
      .filter(ds => !isClosedEntry(menuPlan.find(m => m.service_date === ds), ds))
      .slice(0, 7);
    forecastRows = days.map(ds => {
      const mp = menuPlan.find(m => m.service_date === ds);
      const calc = calcLearnedPrep(ds, mp, whatIfMeal, whatIfCirc !== 'Normal Day' ? whatIfCirc : '');
      const isServed = Boolean(mp && mp.status === 'SERVED' && mp.served_portions != null);
      const isPinned = Boolean(state._manualPlannedDates && state._manualPlannedDates[ds] && mp && Number(mp.planned_portions) > 0);
      const plannedPrep = isPinned ? Number(mp.planned_portions) : calc.prep;
      return {
        date: ds,
        label: dLabel(ds),
        meal: whatIfMeal ? ((recipes.find(r => r.id === whatIfMeal)?.name) || whatIfMeal) : getMealTitle(mp),
        expected: calc.expected,
        prep: plannedPrep,
        actual: isServed ? Number(mp.served_portions) : null,
        isToday: ds === today,
        isPinned
      };
    });
  } else if (hz === 'weeks') {
    for (let i = 1; i <= 8; i++) {
      const exp = Math.round((fc.avgRecent || 30) * 4 * mealMult * circMult);
      forecastRows.push({ label: 'Week +' + i, meal: '4 open service days', expected: exp, prep: Math.ceil((exp * 1.05) / 5) * 5, actual: null });
    }
  } else if (hz === 'months') {
    const mNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curM = new Date().getMonth();
    for (let i = 1; i <= 12; i++) {
      const exp = Math.round((fc.avgRecent || 30) * 17 * mealMult * circMult);
      forecastRows.push({ label: mNames[(curM + i) % 12], meal: '~17 open service days', expected: exp, prep: Math.ceil((exp * 1.05) / 5) * 5, actual: null });
    }
  } else {
    const curY = new Date().getFullYear();
    for (let i = 0; i < 3; i++) {
      const exp = Math.round((fc.avgRecent || 30) * 204 * mealMult * circMult);
      forecastRows.push({ label: String(curY + i), meal: '~204 open service days', expected: exp, prep: Math.ceil((exp * 1.05) / 5) * 5, actual: null });
    }
  }

  const CIRC_LIST = ['Normal Day', 'Holiday Meal', 'Snow / Cold Snap', 'Heavy Rain / Storm', 'Food Pantry Day', 'Community Event'];

  main.innerHTML = `
    <div id="kms-forecasting-root" class="space-y-4">
      <!-- Branded Header Banner -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Attendance &amp; Portion Forecasting</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">Patrons Served &amp; Planned Portion Forecast</h2>
              <div class="text-xs text-white/85 mt-0.5">Compare Planned vs. Actual turnout, log daily attendance, and automatically refine future prep counts.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3.5 py-2 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Forecast (Letter)</button>
            ${canEdit ? '<button type="button" id="btn-fc-bulk-past" class="px-3.5 py-2 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">+ Bulk Enter Past Dates</button>' : ''}
          </div>
        </div>
      </div>

      <!-- 4 Clear At-a-Glance KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Recent Daily Average</div>
          <div class="text-xl font-black text-[#1b365d] mt-0.5">${(fc.avgRecent || 0).toFixed(1)} <span class="text-xs font-bold text-slate-500">patrons/day</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${fc.openCount || 0} logged open services &bull; Overall ${(fc.avgAll || 0).toFixed(1)}/day</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#b3122b]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Next Open Service Plan</div>
          <div class="text-xl font-black text-[#b3122b] mt-0.5">${nextOpenPlanned} <span class="text-xs font-bold text-slate-500">portions</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5 truncate" title="${esc(getMealTitle(nextOpenMp))}">${esc(dLabel(nextOpenDate))} &bull; ${esc(getMealTitle(nextOpenMp))}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-emerald-600">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Planned vs. Actual Fit</div>
          <div class="text-xl font-black text-emerald-700 mt-0.5">${accuracyPct !== null ? accuracyPct + '%' : 'Learning'} <span class="text-xs font-bold text-slate-500">${avgAbsDiff !== null ? `(±${avgAbsDiff.toFixed(1)} meals)` : ''}</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${varianceSamples.length ? `Avg difference across last ${varianceSamples.length} days` : 'Log served counts to measure accuracy'}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Busiest Service Day</div>
          <div class="text-xl font-black text-[#1b365d] mt-0.5">${busiestDow ? busiestDow.day : 'Fri'} <span class="text-xs font-bold text-slate-500">~${busiestDow ? busiestDow.avg : 32}/day</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${busiestDow ? `${busiestDow.pct >= 0 ? '+' : ''}${busiestDow.pct}% vs. weekly average` : 'Mon / Tue / Wed / Fri'}</div>
        </div>
      </div>

      <!-- Clearly Labeled Log / Update Attendance Form -->
      ${canEdit ? `
      <form id="form-fc-log-v2" class="kms-card p-4 space-y-3 no-print">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
          <div>
            <h3 class="text-sm font-extrabold text-[#1b365d]">Log or Update Service Attendance</h3>
            <p class="text-xs text-slate-600">Pick a date and enter Actual Served (or mark Closed). Upcoming planned portions update automatically.</p>
          </div>
          <div class="text-xs px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700">
            <strong>${esc(dLabel(formDate))}:</strong> ${esc(getMealTitle(formMp))} &bull; Planned: <strong>${formPlannedDisplay}</strong> <button type="button" data-mp-closeout="${esc(formDate)}" class="ml-2 px-2.5 py-0.5 rounded bg-[#1b365d] hover:bg-[#14294a] text-white text-[11px] font-bold">Cooked Stock &amp; Leftovers</button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div class="lg:col-span-2">
            <label for="fc-v2-date" class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Service Date</label>
            <input id="fc-v2-date" name="service_date" type="date" value="${esc(formDate)}" required class="kms-input w-full text-xs font-bold py-2" />
          </div>

          <div class="lg:col-span-2">
            <label for="fc-v2-status" class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Service Status</label>
            <select id="fc-v2-status" name="service_status" class="kms-input w-full text-xs font-bold py-2">
              <option value="SERVED" ${formStatus === 'SERVED' ? 'selected' : ''}>Open — Lunch Served</option>
              <option value="CLOSED" ${formStatus === 'CLOSED' ? 'selected' : ''}>Closed — Holiday / No Service</option>
            </select>
          </div>

          <div class="lg:col-span-2">
            <label for="fc-v2-actual" class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Actual Served</label>
            <input id="fc-v2-actual" name="actual_served" type="number" min="0" max="500" step="1" value="${esc(formActualVal)}" ${formStatus === 'CLOSED' ? 'disabled' : 'required'} placeholder="${formStatus === 'CLOSED' ? '0 (Closed)' : 'e.g., 35'}" class="kms-input w-full text-xs font-extrabold py-2 ${formStatus === 'CLOSED' ? 'bg-slate-100 text-slate-400' : ''}" />
          </div>

          <div class="lg:col-span-2">
            <label for="fc-v2-circ" class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Condition / Weather</label>
            <select id="fc-v2-circ" name="circumstance" ${formStatus === 'CLOSED' ? 'disabled' : ''} class="kms-input w-full text-xs py-2 ${formStatus === 'CLOSED' ? 'bg-slate-100 text-slate-400' : ''}">
              ${CIRC_LIST.map(c => `<option value="${esc(c)}" ${formCirc === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>

          <div class="lg:col-span-2">
            <label for="fc-v2-note" class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">Notes (Optional)</label>
            <input id="fc-v2-note" name="note" type="text" value="${esc(formNote)}" placeholder="${formStatus === 'CLOSED' ? 'e.g., Christmas Holiday' : 'e.g., Rainy morning, busy line'}" class="kms-input w-full text-xs py-2" />
          </div>

          <div class="lg:col-span-2">
            <button type="submit" class="w-full py-2 px-3 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">
              ${formStatus === 'CLOSED' ? 'Save Closed Day' : ''}
            </button>
          </div>
        </div>

        ${unloggedRecentDates.length ? `
        <div class="pt-2 border-t border-[var(--line)] flex flex-wrap items-center gap-1.5 text-xs">
          <span class="font-bold text-amber-800">` : ''}
      </form>` : ''}

      <!-- Main Visual Comparison Card: Planned vs Actual OR Upcoming Forecast -->
      <div class="kms-card p-4 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            <button type="button" data-fc-mode="actuals" class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold border ${viewMode === 'actuals' ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]'}">Planned vs. Actual (Recent History)</button>
            <button type="button" data-fc-mode="upcoming" class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold border ${viewMode === 'upcoming' ? 'bg-[#b3122b] text-white border-[#b3122b]' : 'kms-btn-alt border-[var(--line)]'}">Upcoming Portion Forecast</button>
          </div>

          ${viewMode === 'upcoming' ? `
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            ${[
              ['days', 'Next 7 Services'],
              ['weeks', '8 Weeks'],
              ['months', '12 Months'],
              ['years', '3 Years']
            ].map(([k, lbl]) => `
              <button type="button" data-fc-hz="${k}" class="px-2.5 py-1 rounded-lg text-xs font-bold border ${hz === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]'}">${lbl}</button>
            `).join('')}
          </div>` : `
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            ${[
              ['7d', 'Last 1 Week'],
              ['30d', 'Last 30 Days'],
              ['all', 'All Logged']
            ].map(([k, lbl]) => `
              <button type="button" data-fc-hist-range="${k}" class="px-2.5 py-1 rounded-lg text-xs font-bold border ${histRange === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]'}">${lbl}</button>
            `).join('')}
          </div>`}
        </div>

        ${viewMode === 'actuals' ? `
        <div class="text-xs text-slate-600 font-semibold">
          ${esc(histCaption)} &bull; Navy = Planned &bull; Red = Actual Served
        </div>` : `
        <div class="flex flex-wrap items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 no-print">
          <span class="font-extrabold text-[#1b365d]">What-If Scenario:</span>
          <select id="fc-v2-whatif-meal" class="kms-input text-xs py-1">
            <option value="">Use Scheduled Meals</option>
            ${recipes.map(r => `<option value="${esc(r.id)}" ${whatIfMeal === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
          </select>
          <select id="fc-v2-whatif-circ" class="kms-input text-xs py-1">
            ${CIRC_LIST.map(c => `<option value="${esc(c)}" ${whatIfCirc === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          ${(whatIfMeal || whatIfCirc !== 'Normal Day') ? '<button type="button" id="btn-fc-reset-whatif" class="text-xs font-bold text-[#b3122b] hover:underline ml-1">Reset</button>' : ''}
        </div>`}

        <!-- Chart Canvas -->
        <div class="w-full h-64 sm:h-72 relative">
          <canvas id="kms-forecast-chart-v2"></canvas>
        </div>

        <!-- Easy-to-Read Data Table -->
        ${viewMode === 'actuals' ? `
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-2 px-3">Date</th>
                <th class="py-2 px-3">Meal Served</th>
                <th class="py-2 px-3 text-center">Planned</th>
                <th class="py-2 px-3 text-center">Actual Served</th>
                <th class="py-2 px-3 text-center">Variance</th>
                <th class="py-2 px-3">Condition / Notes</th>
                ${canEdit ? '<th class="py-2 px-3 text-right no-print">Action</th>' : ''}
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${tableActualRows.map(r => {
                let varBadge = '<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">Closed</span>';
                if (!r.isClosed) {
                  if (!r.isServed || r.actual === null) {
                    varBadge = '<span class="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">Not Logged</span>';
                  } else if (r.planned <= 0) {
                    varBadge = '<span class="text-slate-400">—</span>';
                  } else {
                    const diff = r.actual - r.planned;
                    if (Math.abs(diff) <= 3) {
                      varBadge = `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">${diff >= 0 ? '+' : ''}${diff} (On Target)</span>`;
                    } else if (diff > 3) {
                      varBadge = `<span class="px-2 py-0.5 rounded bg-red-100 text-red-900 font-bold">+${diff} Over Plan</span>`;
                    } else {
                      varBadge = `<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">${diff} Under Plan</span>`;
                    }
                  }
                }
                return `
                  <tr class="${r.isClosed ? 'bg-slate-50 text-slate-500' : (!r.isServed ? 'bg-amber-50/30' : 'hover:bg-slate-50/70')}">
                    <td class="py-2 px-3 font-bold whitespace-nowrap">${esc(dLabel(r.service_date))}${r.service_date === today ? ' <span class="ml-1 px-1.5 py-0.5 rounded bg-[#b3122b] text-white text-[9px] uppercase">Today</span>' : ''}</td>
                    <td class="py-2 px-3 font-semibold">${esc(r.meal)}</td>
                    <td class="py-2 px-3 text-center font-bold text-[#1b365d]">${r.isClosed ? '0' : (r.planned > 0 ? r.planned : '—')}</td>
                    <td class="py-2 px-3 text-center font-black ${r.isClosed ? 'text-slate-400' : (r.isServed ? 'text-[#b3122b]' : 'text-amber-700')}">${r.isClosed ? 'CLOSED' : (r.isServed ? r.actual : '—')}</td>
                    <td class="py-2 px-3 text-center whitespace-nowrap">${varBadge}</td>
                    <td class="py-2 px-3 text-[11px] text-slate-600">${esc(r.circumstance)}${r.note ? ` &bull; ${esc(r.note)}` : ''}</td>
                    ${canEdit ? `<td class="py-2 px-3 text-right no-print"><button type="button" data-fc-edit-date="${esc(r.service_date)}" class="kms-btn-alt px-2.5 py-1 text-[11px] font-bold">${r.isServed || r.isClosed ? 'Edit' : 'Log'}</button></td>` : ''}
                  </tr>`;
              }).join('') || '<tr><td colspan="7" class="py-4 text-center text-slate-500">No service dates found in this window.</td></tr>'}
            </tbody>
          </table>
        </div>` : `
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-2 px-3">${hz === 'days' ? 'Service Date' : 'Period'}</th>
                <th class="py-2 px-3">${hz === 'days' ? 'Scheduled Meal' : 'Scope'}</th>
                <th class="py-2 px-3 text-center">Expected Turnout</th>
                <th class="py-2 px-3 text-center">Planned Prep (+5% Buffer)</th>
                ${hz === 'days' ? '<th class="py-2 px-3 text-center">Status</th>' : ''}
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${forecastRows.map(r => `
                <tr class="${r.isToday ? 'bg-red-50/40' : 'hover:bg-slate-50/70'}">
                  <td class="py-2 px-3 font-bold whitespace-nowrap">${esc(r.label)}${r.isToday ? ' <span class="ml-1 px-1.5 py-0.5 rounded bg-[#b3122b] text-white text-[9px] uppercase">Today</span>' : ''}</td>
                  <td class="py-2 px-3 font-semibold text-slate-800">${esc(r.meal)}</td>
                  <td class="py-2 px-3 text-center font-bold text-[#b3122b]">${r.expected.toLocaleString()} patrons</td>
                  <td class="py-2 px-3 text-center font-black text-[#1b365d]">${r.prep.toLocaleString()} portions${r.isPinned ? ' <span class="text-[10px] font-semibold text-slate-500">(Pinned)</span>' : ''}</td>
                  ${hz === 'days' ? `<td class="py-2 px-3 text-center">${r.actual !== null ? `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">Served: ${r.actual}</span>` : '<span class="px-2 py-0.5 rounded bg-blue-50 text-[#1b365d] font-bold">Upcoming</span>'}</td>` : ''}
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`}
      </div>

      <!-- Plain-English Attendance Patterns -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="kms-card p-4 space-y-2.5 print-keep">
          <div class="border-b border-[var(--line)] pb-1.5">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Average Attendance by Day of Week</h3>
            <p class="text-[11px] text-slate-500">Learned directly from your past open service days.</p>
          </div>
          <div class="space-y-2">
            ${dowStats.map(d => {
              const maxAvg = Math.max(1, ...dowStats.map(x => x.avg));
              const wPct = Math.max(15, Math.round((d.avg / maxAvg) * 100));
              return `
                <div class="flex items-center gap-3 text-xs">
                  <div class="w-10 font-extrabold text-[#1b365d]">${d.day}</div>
                  <div class="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden border border-slate-200">
                    <div class="h-full bg-[#1b365d] text-white text-[10px] font-bold flex items-center justify-end pr-2 rounded-full" style="width:${wPct}%">~${d.avg} / day</div>
                  </div>
                  <div class="w-14 text-right font-bold ${d.pct >= 0 ? 'text-emerald-700' : 'text-amber-700'}">${d.pct >= 0 ? '+' : ''}${d.pct}%</div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div class="kms-card p-4 space-y-2.5 print-keep">
          <div class="border-b border-[var(--line)] pb-1.5">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Highest-Turnout Meals Logged</h3>
            <p class="text-[11px] text-slate-500">Average Actual Served per entrée across logged services.</p>
          </div>
          <div class="space-y-2">
            ${topMeals.length ? topMeals.map(m => {
              const maxM = Math.max(1, ...topMeals.map(x => x.avg));
              const wPct = Math.max(18, Math.round((m.avg / maxM) * 100));
              return `
                <div class="space-y-0.5 text-xs">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-slate-800 truncate">${esc(m.name)}</span>
                    <span class="font-extrabold text-[#b3122b] shrink-0">${m.avg} avg <span class="text-[10px] font-normal text-slate-500">(${m.count}x)</span></span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div class="h-full bg-[#b3122b] rounded-full" style="width:${wPct}%"></div>
                  </div>
                </div>`;
            }).join('') : '<p class="text-xs text-slate-500">Log a few service days to see meal popularity rankings.</p>'}
          </div>
        </div>
      </div>
    </div>`;

  // === RENDER CHART.JS ===
  const canvas = document.getElementById('kms-forecast-chart-v2');
  if (canvas && typeof window.Chart === 'function') {
    const ctx = canvas.getContext('2d');
    let labels = [];
    let datasets = [];

    if (viewMode === 'actuals') {
      labels = chartActualRows.map(r => dLabel(r.service_date));
      datasets = [
        {
          label: 'Planned Portions',
          data: chartActualRows.map(r => r.planned),
          backgroundColor: '#1b365d',
          borderRadius: 6
        },
        {
          label: 'Actual Served',
          data: chartActualRows.map(r => r.actual),
          backgroundColor: '#b3122b',
          borderRadius: 6
        }
      ];
    } else {
      labels = forecastRows.map(r => r.label);
      datasets = [
        {
          label: 'Expected Turnout',
          data: forecastRows.map(r => r.expected),
          backgroundColor: '#b3122b',
          borderRadius: 6
        },
        {
          label: 'Planned Prep (+5% Buffer)',
          data: forecastRows.map(r => r.prep),
          backgroundColor: '#1b365d',
          borderRadius: 6
        }
      ];
      if (hz === 'days' && forecastRows.some(r => r.actual !== null)) {
        datasets.push({
          label: 'Actual Served (Logged)',
          data: forecastRows.map(r => r.actual),
          backgroundColor: '#059669',
          borderRadius: 6
        });
      }
    }

    forecastChart = new window.Chart(ctx, {
      type: 'bar',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 10, font: { size: 11, weight: 'bold' } } },
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex;
                if (idx == null) return '';
                if (viewMode === 'actuals' && chartActualRows[idx]) {
                  const r = chartActualRows[idx];
                  if (r.actual === null) return [`Meal: ${r.meal}`, 'Actual Served: Not logged yet'];
                  const diff = r.actual - r.planned;
                  return [`Meal: ${r.meal}`, `Variance: ${diff >= 0 ? '+' : ''}${diff} meals`];
                }
                if (viewMode === 'upcoming' && forecastRows[idx]) {
                  return [`Meal: ${forecastRows[idx].meal}`];
                }
                return '';
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#e2e8f0' }, ticks: { precision: 0 } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}


// === HIDE_FORECAST_ATTENDANCE_ENTRY_FORM ===
(function hideForecastAttendanceForm() {
  if (window.__kmsForecastAttendanceHidden) return;
  window.__kmsForecastAttendanceHidden = true;

  function pruneAttendanceEntryBlocks() {
    if (typeof state === 'undefined' || !state) return;
    if (!['forecasting', 'forecast'].includes(String(state.activeTab || ''))) return;
    const main = document.getElementById('app-main');
    if (!main) return;

    main.querySelectorAll('form').forEach(f => {
      if (/actual patrons served|saves*&s*recalculate|service status/i.test(f.textContent || '')) {
        const card = f.closest('.kms-card') || f;
        card.remove();
      }
    });

    main.querySelectorAll('div, p, span').forEach(el => {
      if (/unlogged days in past week/i.test(el.textContent || '') && el.children.length <= 6) {
        el.remove();
      }
    });
  }

  const mainEl = document.getElementById('app-main');
  if (mainEl) {
    new MutationObserver(pruneAttendanceEntryBlocks).observe(mainEl, { childList: true, subtree: true });
  }
  setTimeout(pruneAttendanceEntryBlocks, 120);
})();
